import "server-only";
import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import { alatUnitBarcode, peminjaman } from "@/db/schema";
import { ApiError } from "@/lib/api";
import type { z } from "zod";
import type { ajukanPeminjamanSchema } from "@/validators/peminjaman";

export interface PeminjamanItem {
  idPeminjaman: number;
  idUser: number;
  namaPeminjam: string;
  emailPeminjam: string;
  noTelpPeminjam: string | null;
  idAlat: number;
  kodeAlat: string;
  namaAlat: string;
  stokTersedia: number;
  namaKategori: string;
  idPetugas: number | null;
  namaPetugas: string | null;
  jumlah: number;
  tglPengajuan: string;
  tglPinjam: string;
  tglKembaliRencana: string;
  status: "menunggu" | "disetujui" | "ditolak" | "dikembalikan";
  catatan: string | null;
}

export interface PeminjamanTerlambatItem extends PeminjamanItem {
  hariTerlambat: number;
  estimasiDenda: number;
}

export async function getKuotaPinjamAktif(idUser: number): Promise<number> {
  const [rows] = await db.execute(
    sql`SELECT fn_pinjam_aktif(${idUser}) AS aktif`,
  );
  const first = (rows as unknown as Array<{ aktif: number }>)[0];
  return Number(first?.aktif ?? 0);
}

export async function ajukanPeminjaman(
  idUser: number,
  data: z.infer<typeof ajukanPeminjamanSchema>,
) {
  try {
    const [rows] = await db.execute(
      sql`CALL sp_ajukan_peminjaman(${idUser}, ${data.idAlat}, ${data.jumlah}, ${data.tglPinjam}, ${data.tglKembaliRencana})`,
    );
    const resultSets = rows as unknown as Array<
      Array<{ id_peminjaman_baru: number }>
    >;
    const idPeminjaman = resultSets?.[0]?.[0]?.id_peminjaman_baru ?? null;
    return { idPeminjaman };
  } catch (error) {
    const err = error as { sqlState?: string; message?: string; code?: string };
    if (err?.sqlState === "45000") {
      throw new ApiError(
        400,
        "QUOTA_EXCEEDED",
        err.message || "Maksimal 3 transaksi peminjaman aktif per peminjam.",
      );
    }
    if (err?.code === "ER_CHECK_CONSTRAINT_VIOLATED") {
      throw new ApiError(
        400,
        "INVALID_INPUT",
        "Jumlah atau rentang tanggal peminjaman tidak valid.",
      );
    }
    throw error;
  }
}

export async function listPeminjamanAll(filters?: {
  status?: string;
  startDate?: string;
  endDate?: string;
}): Promise<PeminjamanItem[]> {
  const conditions = [sql`1 = 1`];
  if (
    filters?.status &&
    ["menunggu", "disetujui", "ditolak", "dikembalikan"].includes(
      filters.status,
    )
  ) {
    conditions.push(sql`p.status = ${filters.status}`);
  }
  if (filters?.startDate) {
    conditions.push(sql`p.tgl_pinjam >= ${filters.startDate}`);
  }
  if (filters?.endDate) {
    conditions.push(sql`p.tgl_pinjam <= ${filters.endDate}`);
  }

  const whereClause = sql.join(conditions, sql` AND `);

  const [rows] = await db.execute(sql`
    SELECT
      p.id_peminjaman AS idPeminjaman,
      p.id_user AS idUser,
      u.nama_lengkap AS namaPeminjam,
      u.email AS emailPeminjam,
      u.no_telp AS noTelpPeminjam,
      p.id_alat AS idAlat,
      a.kode_alat AS kodeAlat,
      a.nama_alat AS namaAlat,
      a.stok AS stokTersedia,
      k.nama_kategori AS namaKategori,
      p.id_petugas AS idPetugas,
      pt.nama_lengkap AS namaPetugas,
      p.jumlah AS jumlah,
      DATE_FORMAT(p.tgl_pengajuan, '%Y-%m-%d %H:%i') AS tglPengajuan,
      DATE_FORMAT(p.tgl_pinjam, '%Y-%m-%d') AS tglPinjam,
      DATE_FORMAT(p.tgl_kembali_rencana, '%Y-%m-%d') AS tglKembaliRencana,
      p.status AS status,
      p.catatan AS catatan
    FROM peminjaman p
    JOIN users u ON u.id_user = p.id_user
    JOIN alat a ON a.id_alat = p.id_alat
    JOIN kategori k ON k.id_kategori = a.id_kategori
    LEFT JOIN users pt ON pt.id_user = p.id_petugas
    WHERE ${whereClause}
    ORDER BY p.id_peminjaman DESC
  `);

  return rows as unknown as PeminjamanItem[];
}

export async function listPeminjamanByUser(
  idUser: number,
): Promise<PeminjamanItem[]> {
  const [rows] = await db.execute(sql`
    SELECT
      p.id_peminjaman AS idPeminjaman,
      p.id_user AS idUser,
      u.nama_lengkap AS namaPeminjam,
      u.email AS emailPeminjam,
      u.no_telp AS noTelpPeminjam,
      p.id_alat AS idAlat,
      a.kode_alat AS kodeAlat,
      a.nama_alat AS namaAlat,
      a.stok AS stokTersedia,
      k.nama_kategori AS namaKategori,
      p.id_petugas AS idPetugas,
      pt.nama_lengkap AS namaPetugas,
      p.jumlah AS jumlah,
      DATE_FORMAT(p.tgl_pengajuan, '%Y-%m-%d %H:%i') AS tglPengajuan,
      DATE_FORMAT(p.tgl_pinjam, '%Y-%m-%d') AS tglPinjam,
      DATE_FORMAT(p.tgl_kembali_rencana, '%Y-%m-%d') AS tglKembaliRencana,
      p.status AS status,
      p.catatan AS catatan
    FROM peminjaman p
    JOIN users u ON u.id_user = p.id_user
    JOIN alat a ON a.id_alat = p.id_alat
    JOIN kategori k ON k.id_kategori = a.id_kategori
    LEFT JOIN users pt ON pt.id_user = p.id_petugas
    WHERE p.id_user = ${idUser}
    ORDER BY p.id_peminjaman DESC
  `);

  return rows as unknown as PeminjamanItem[];
}

export async function listPeminjamanTerlambat(): Promise<
  PeminjamanTerlambatItem[]
> {
  const [rows] = await db.execute(sql`
    SELECT
      p.id_peminjaman AS idPeminjaman,
      p.id_user AS idUser,
      u.nama_lengkap AS namaPeminjam,
      u.email AS emailPeminjam,
      u.no_telp AS noTelpPeminjam,
      p.id_alat AS idAlat,
      a.kode_alat AS kodeAlat,
      a.nama_alat AS namaAlat,
      a.stok AS stokTersedia,
      k.nama_kategori AS namaKategori,
      p.id_petugas AS idPetugas,
      pt.nama_lengkap AS namaPetugas,
      p.jumlah AS jumlah,
      DATE_FORMAT(p.tgl_pengajuan, '%Y-%m-%d %H:%i') AS tglPengajuan,
      DATE_FORMAT(p.tgl_pinjam, '%Y-%m-%d') AS tglPinjam,
      DATE_FORMAT(p.tgl_kembali_rencana, '%Y-%m-%d') AS tglKembaliRencana,
      p.status AS status,
      p.catatan AS catatan,
      DATEDIFF(CURDATE(), p.tgl_kembali_rencana) AS hariTerlambat,
      CAST(fn_hitung_denda(p.tgl_kembali_rencana, CURDATE(), p.jumlah) AS DECIMAL(10,2)) AS estimasiDenda
    FROM peminjaman p
    JOIN users u ON u.id_user = p.id_user
    JOIN alat a ON a.id_alat = p.id_alat
    JOIN kategori k ON k.id_kategori = a.id_kategori
    LEFT JOIN users pt ON pt.id_user = p.id_petugas
    WHERE p.status = 'disetujui' AND p.tgl_kembali_rencana < CURDATE()
    ORDER BY p.tgl_kembali_rencana ASC
  `);

  return (rows as unknown as PeminjamanTerlambatItem[]).map((r) => ({
    ...r,
    hariTerlambat: Number(r.hariTerlambat),
    estimasiDenda: Number(r.estimasiDenda),
  }));
}

export async function setujuiPeminjaman(
  idPeminjaman: number,
  idPetugas: number,
  scannedBarcodes: string[],
) {
  const uniqueCodes = Array.from(
    new Set(scannedBarcodes.map((c) => c.trim()).filter(Boolean)),
  );

  const [loan] = await db
    .select({
      idPeminjaman: peminjaman.idPeminjaman,
      idAlat: peminjaman.idAlat,
      jumlah: peminjaman.jumlah,
      status: peminjaman.status,
    })
    .from(peminjaman)
    .where(eq(peminjaman.idPeminjaman, idPeminjaman))
    .limit(1);

  if (!loan) {
    throw new ApiError(404, "NOT_FOUND", "Data peminjaman tidak ditemukan.");
  }
  if (loan.status !== "menunggu") {
    throw new ApiError(
      400,
      "INVALID_STATUS",
      "Pengajuan peminjaman sudah diproses sebelumnya.",
    );
  }
  if (uniqueCodes.length !== loan.jumlah) {
    throw new ApiError(
      400,
      "BARCODE_COUNT_MISMATCH",
      `Jumlah barcode yang di-scan (${uniqueCodes.length}) harus sesuai jumlah peminjaman (${loan.jumlah} unit).`,
    );
  }

  const matchedUnits = await db
    .select({ kodeBarcodeUnit: alatUnitBarcode.kodeBarcodeUnit })
    .from(alatUnitBarcode)
    .where(
      and(
        eq(alatUnitBarcode.idAlat, loan.idAlat),
        inArray(alatUnitBarcode.kodeBarcodeUnit, uniqueCodes),
      ),
    );

  const matchedSet = new Set(matchedUnits.map((u) => u.kodeBarcodeUnit));
  const invalidCodes = uniqueCodes.filter((c) => !matchedSet.has(c));
  if (invalidCodes.length > 0) {
    throw new ApiError(
      400,
      "INVALID_BARCODE",
      `Barcode unit tidak valid untuk alat ini: ${invalidCodes.join(", ")}`,
    );
  }

  const [rows] = await db.execute(
    sql`CALL sp_setujui_peminjaman(${idPeminjaman}, ${idPetugas})`,
  );
  const resultSets = rows as unknown as Array<Array<{ pesan?: string }>>;
  const pesan = resultSets?.[0]?.[0]?.pesan ?? "";
  if (pesan.startsWith("GAGAL")) {
    throw new ApiError(400, "APPROVE_FAILED", pesan);
  }

  await db
    .update(peminjaman)
    .set({ unitBarcodes: uniqueCodes })
    .where(eq(peminjaman.idPeminjaman, idPeminjaman));

  if (uniqueCodes.length > 0) {
    await db
      .update(alatUnitBarcode)
      .set({ statusUnit: "dipinjam" })
      .where(
        and(
          eq(alatUnitBarcode.idAlat, loan.idAlat),
          inArray(alatUnitBarcode.kodeBarcodeUnit, uniqueCodes),
        ),
      );
  }

  return {
    pesan: pesan || "BERHASIL: Peminjaman diproses dan berstatus dipinjam",
  };
}

export async function tolakPeminjaman(
  idPeminjaman: number,
  idPetugas: number,
  catatan: string,
) {
  await db.execute(
    sql`CALL sp_tolak_peminjaman(${idPeminjaman}, ${idPetugas}, ${catatan})`,
  );
}

export async function listBorrowedUnitsByPeminjaman(
  idPeminjamanList: number[],
): Promise<Record<number, string[]>> {
  if (idPeminjamanList.length === 0) return {};
  const rows = await db
    .select({
      idPeminjaman: peminjaman.idPeminjaman,
      unitBarcodes: peminjaman.unitBarcodes,
    })
    .from(peminjaman)
    .where(inArray(peminjaman.idPeminjaman, idPeminjamanList));

  const map: Record<number, string[]> = {};
  for (const r of rows) {
    if (Array.isArray(r.unitBarcodes) && r.unitBarcodes.length > 0) {
      map[r.idPeminjaman] = r.unitBarcodes;
    }
  }
  return map;
}
