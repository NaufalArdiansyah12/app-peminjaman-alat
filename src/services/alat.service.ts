import "server-only";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { alat, alatUnitBarcode } from "@/db/schema";
import { ApiError } from "@/lib/api";
import type { z } from "zod";
import type { alatSchema } from "@/validators/alat";

export interface InventarisAlatItem {
  idAlat: number;
  idKategori: number;
  kodeAlat: string;
  barcode: string | null;
  namaAlat: string;
  namaKategori: string;
  kondisi: "baik" | "rusak ringan" | "rusak berat";
  stokTersedia: number;
  sedangDipinjam: number;
  totalAset: number;
  gambar: string | null;
  keterangan: string | null;
  jumlahLabelUnit: number;
}

export interface UnitBarcodeItem {
  idUnit: number;
  idAlat: number;
  unitKe: number;
  kodeBarcodeUnit: string;
}

export async function listInventarisAlat(): Promise<InventarisAlatItem[]> {
  const [rows] = await db.execute(sql`
    SELECT
      v.id_alat AS idAlat,
      a.id_kategori AS idKategori,
      v.kode_alat AS kodeAlat,
      v.barcode AS barcode,
      v.nama_alat AS namaAlat,
      v.nama_kategori AS namaKategori,
      v.kondisi AS kondisi,
      CAST(v.stok_tersedia AS SIGNED) AS stokTersedia,
      CAST(v.sedang_dipinjam AS SIGNED) AS sedangDipinjam,
      CAST(v.total_aset AS SIGNED) AS totalAset,
      a.gambar AS gambar,
      a.keterangan AS keterangan,
      (SELECT COUNT(*) FROM alat_unit_barcode ub WHERE ub.id_alat = v.id_alat) AS jumlahLabelUnit
    FROM v_inventaris_alat v
    JOIN alat a ON a.id_alat = v.id_alat
    ORDER BY v.nama_alat ASC
  `);
  return (rows as unknown as InventarisAlatItem[]).map((r) => ({
    ...r,
    jumlahLabelUnit: Number(r.jumlahLabelUnit ?? 0),
  }));
}

export async function listUnitBarcodes(idAlat: number) {
  const [item] = await db
    .select({
      idAlat: alat.idAlat,
      kodeAlat: alat.kodeAlat,
      barcode: alat.barcode,
      namaAlat: alat.namaAlat,
      stok: alat.stok,
    })
    .from(alat)
    .where(eq(alat.idAlat, idAlat))
    .limit(1);

  if (!item) {
    throw new ApiError(404, "NOT_FOUND", "Alat tidak ditemukan.");
  }

  const units = await db
    .select({
      idUnit: alatUnitBarcode.idUnit,
      idAlat: alatUnitBarcode.idAlat,
      unitKe: alatUnitBarcode.unitKe,
      kodeBarcodeUnit: alatUnitBarcode.kodeBarcodeUnit,
    })
    .from(alatUnitBarcode)
    .where(eq(alatUnitBarcode.idAlat, idAlat))
    .orderBy(asc(alatUnitBarcode.unitKe));

  return { alat: item, unitBarcodes: units };
}

function handleAlatWriteError(error: unknown): never {
  const err = error as { code?: string; message?: string; sqlState?: string };
  if (err?.code === "ER_DUP_ENTRY") {
    if (err.message?.includes("uq_alat_kode")) {
      throw new ApiError(409, "DUPLICATE_KODE", "Kode alat sudah terdaftar.");
    }
    if (err.message?.includes("uq_alat_barcode")) {
      throw new ApiError(
        409,
        "DUPLICATE_BARCODE",
        "Barcode pabrik sudah digunakan.",
      );
    }
    throw new ApiError(409, "DUPLICATE_ENTRY", "Kode alat atau barcode sudah ada.");
  }
  if (err?.sqlState === "45000") {
    throw new ApiError(400, "INVALID_STOCK", err.message || "Stok tidak valid.");
  }
  throw error;
}

export async function createAlat(data: z.infer<typeof alatSchema>) {
  try {
    return await db.transaction(async (tx) => {
      const barcodePabrik = data.barcode.trim();

      let kodeAlat = data.kodeAlat?.trim();
      if (!kodeAlat) {
        const [maxRows] = await tx.execute(
          sql`SELECT COALESCE(MAX(id_alat), 0) + 1 AS nextId FROM alat`,
        );
        const nextId = Number(
          (maxRows as unknown as Array<{ nextId: number }>)[0]?.nextId ?? 1,
        );
        kodeAlat = `RPL-${String(nextId).padStart(3, "0")}`;
      }

      const [result] = await tx.insert(alat).values({
        idKategori: data.idKategori,
        kodeAlat,
        // Keep barcode NULL so trg_alat_bi_barcode fills it from kode_alat.
        barcode: barcodePabrik || null,
        namaAlat: data.namaAlat,
        stok: data.stok,
        kondisi: data.kondisi,
        gambar: data.gambar || null,
        keterangan: data.keterangan || null,
      });
      const idAlat = result.insertId;

      const [createdAlat] = await tx
        .select({ barcode: alat.barcode })
        .from(alat)
        .where(eq(alat.idAlat, idAlat))
        .limit(1);
      if (!createdAlat?.barcode) {
        throw new ApiError(
          500,
          "BARCODE_NOT_GENERATED",
          "Database tidak mengisi barcode alat. Pastikan trigger trg_alat_bi_barcode aktif.",
        );
      }
      const effectiveBarcode = createdAlat.barcode;

      if (data.stok > 0) {
        const unitRows = Array.from({ length: data.stok }, (_, idx) => {
          const unitKe = idx + 1;
          const suffix = String(unitKe).padStart(3, "0");
          return {
            idAlat,
            unitKe,
            kodeBarcodeUnit: `${effectiveBarcode} ${suffix}`,
          };
        });
        await tx.insert(alatUnitBarcode).values(unitRows);
      }

      return { idAlat };
    });
  } catch (error) {
    handleAlatWriteError(error);
  }
}

export async function updateAlat(
  idAlat: number,
  data: z.infer<typeof alatSchema>,
) {
  try {
    await db.transaction(async (tx) => {
      const barcodePabrik = data.barcode.trim();
      const updateSet: {
        idKategori: number;
        kodeAlat?: string;
        barcode: string;
        namaAlat: string;
        stok: number;
        kondisi: "baik" | "rusak ringan" | "rusak berat";
        gambar: string | null;
        keterangan: string | null;
      } = {
        idKategori: data.idKategori,
        barcode: barcodePabrik,
        namaAlat: data.namaAlat,
        stok: data.stok,
        kondisi: data.kondisi,
        gambar: data.gambar || null,
        keterangan: data.keterangan || null,
      };
      if (data.kodeAlat && data.kodeAlat.trim() !== "") {
        updateSet.kodeAlat = data.kodeAlat.trim();
      }

      const [result] = await tx
        .update(alat)
        .set(updateSet)
        .where(eq(alat.idAlat, idAlat));

      if (result.affectedRows === 0) {
        throw new ApiError(404, "NOT_FOUND", "Alat tidak ditemukan.");
      }

      // Generate tambahan barcode unit jika stok bertambah melebihi label yang ada
      const existingUnits = await tx
        .select({ unitKe: alatUnitBarcode.unitKe })
        .from(alatUnitBarcode)
        .where(eq(alatUnitBarcode.idAlat, idAlat));

      const maxUnitKe = existingUnits.reduce(
        (max, u) => Math.max(max, u.unitKe),
        0,
      );
      if (data.stok > existingUnits.length) {
        const needed = data.stok - existingUnits.length;
        const newRows = Array.from({ length: needed }, (_, idx) => {
          const unitKe = maxUnitKe + idx + 1;
          const suffix = String(unitKe).padStart(3, "0");
          return {
            idAlat,
            unitKe,
            kodeBarcodeUnit: `${barcodePabrik} ${suffix}`,
          };
        });
        await tx.insert(alatUnitBarcode).values(newRows);
      }
    });
  } catch (error) {
    handleAlatWriteError(error);
  }
}

export async function deleteAlat(idAlat: number) {
  try {
    const [activeRows] = await db.execute(sql`
      SELECT COUNT(*) AS cnt
      FROM peminjaman
      WHERE id_alat = ${idAlat} AND status IN ('menunggu', 'disetujui')
    `);
    const activeCount = Number(
      (activeRows as unknown as Array<{ cnt: number }>)[0]?.cnt ?? 0,
    );
    if (activeCount > 0) {
      throw new ApiError(
        409,
        "ALAT_BORROWED",
        "Alat tidak dapat dihapus karena sedang dipinjam atau memiliki pengajuan aktif.",
      );
    }

    const [result] = await db.delete(alat).where(eq(alat.idAlat, idAlat));
    if (result.affectedRows === 0) {
      throw new ApiError(404, "NOT_FOUND", "Alat tidak ditemukan.");
    }
  } catch (error) {
    if (error instanceof ApiError) throw error;
    const err = error as { code?: string };
    if (err?.code === "ER_ROW_IS_REFERENCED_2") {
      throw new ApiError(
        409,
        "ALAT_IN_USE",
        "Alat tidak dapat dihapus karena sudah memiliki riwayat peminjaman.",
      );
    }
    throw error;
  }
}
