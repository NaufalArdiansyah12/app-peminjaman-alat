import "server-only";
import { eq, inArray, sql } from "drizzle-orm";
import { db } from "@/db";
import {
  alatUnitBarcode,
  logAktivitas,
  peminjaman,
  pengembalian,
} from "@/db/schema";
import { ApiError } from "@/lib/api";
import type { z } from "zod";
import type { prosesPengembalianSchema } from "@/validators/peminjaman";

export interface PengembalianItem {
  idPengembalian: number;
  idPeminjaman: number;
  idUser: number;
  namaPeminjam: string;
  emailPeminjam: string;
  namaAlat: string;
  kodeAlat: string;
  jumlah: number;
  namaPetugas: string;
  tglPinjam: string;
  tglKembaliRencana: string;
  tglKembali: string;
  kondisiKembali: "baik" | "rusak ringan" | "rusak berat";
  hariTerlambat: number;
  denda: number;
  statusDenda: "tidak_ada" | "belum_lunas" | "lunas";
  catatan: string | null;
}

export async function prosesPengembalian(
  idPeminjaman: number,
  idPetugas: number,
  data: z.infer<typeof prosesPengembalianSchema>,
) {
  const [loan] = await db
    .select({ unitBarcodes: peminjaman.unitBarcodes })
    .from(peminjaman)
    .where(eq(peminjaman.idPeminjaman, idPeminjaman))
    .limit(1);

  const linkedBarcodes = Array.isArray(loan?.unitBarcodes)
    ? loan.unitBarcodes
    : [];

  if (linkedBarcodes.length > 0) {
    const expectedSet = new Set(linkedBarcodes);
    const scannedSet = new Set(
      (data.returnedBarcodes ?? []).map((b) => b.trim()).filter(Boolean),
    );
    const mismatch = Array.from(scannedSet).filter((b) => !expectedSet.has(b));
    if (mismatch.length > 0) {
      throw new ApiError(
        400,
        "BARCODE_MISMATCH",
        `Barcode tidak sesuai dengan barang yang dipinjam: ${mismatch.join(", ")}`,
      );
    }
    if (scannedSet.size !== expectedSet.size) {
      throw new ApiError(
        400,
        "BARCODE_INCOMPLETE",
        `Wajib scan seluruh ${expectedSet.size} barcode unit yang dipinjam sebelum menyimpan pengembalian.`,
      );
    }
  }

  const [rows] = await db.execute(
    sql`CALL sp_proses_pengembalian(${idPeminjaman}, ${idPetugas}, ${data.tglKembali}, ${data.kondisiKembali}, ${data.catatan || null})`,
  );
  const resultSets = rows as unknown as Array<Array<{ pesan?: string }>>;
  const pesan = resultSets?.[0]?.[0]?.pesan ?? "";
  if (pesan.startsWith("GAGAL")) {
    throw new ApiError(400, "RETURN_FAILED", pesan);
  }

  if (linkedBarcodes.length > 0) {
    await db
      .update(alatUnitBarcode)
      .set({ statusUnit: "tersedia" })
      .where(inArray(alatUnitBarcode.kodeBarcodeUnit, linkedBarcodes));
  }

  return { pesan: pesan || "BERHASIL: Pengembalian diproses" };
}

export async function listPengembalianAll(): Promise<PengembalianItem[]> {
  const [rows] = await db.execute(sql`
    SELECT
      pg.id_pengembalian AS idPengembalian,
      pg.id_peminjaman AS idPeminjaman,
      p.id_user AS idUser,
      u.nama_lengkap AS namaPeminjam,
      u.email AS emailPeminjam,
      a.nama_alat AS namaAlat,
      a.kode_alat AS kodeAlat,
      p.jumlah AS jumlah,
      pt.nama_lengkap AS namaPetugas,
      DATE_FORMAT(p.tgl_pinjam, '%Y-%m-%d') AS tglPinjam,
      DATE_FORMAT(p.tgl_kembali_rencana, '%Y-%m-%d') AS tglKembaliRencana,
      DATE_FORMAT(pg.tgl_kembali, '%Y-%m-%d') AS tglKembali,
      pg.kondisi_kembali AS kondisiKembali,
      pg.hari_terlambat AS hariTerlambat,
      CAST(pg.denda AS DECIMAL(10,2)) AS denda,
      pg.status_denda AS statusDenda,
      pg.catatan AS catatan
    FROM pengembalian pg
    JOIN peminjaman p ON p.id_peminjaman = pg.id_peminjaman
    JOIN users u ON u.id_user = p.id_user
    JOIN alat a ON a.id_alat = p.id_alat
    JOIN users pt ON pt.id_user = pg.id_petugas
    ORDER BY pg.id_pengembalian DESC
  `);
  return (rows as unknown as PengembalianItem[]).map((r) => ({
    ...r,
    denda: Number(r.denda),
    hariTerlambat: Number(r.hariTerlambat),
  }));
}

export async function listPengembalianByUser(
  idUser: number,
): Promise<PengembalianItem[]> {
  const [rows] = await db.execute(sql`
    SELECT
      pg.id_pengembalian AS idPengembalian,
      pg.id_peminjaman AS idPeminjaman,
      p.id_user AS idUser,
      u.nama_lengkap AS namaPeminjam,
      u.email AS emailPeminjam,
      a.nama_alat AS namaAlat,
      a.kode_alat AS kodeAlat,
      p.jumlah AS jumlah,
      pt.nama_lengkap AS namaPetugas,
      DATE_FORMAT(p.tgl_pinjam, '%Y-%m-%d') AS tglPinjam,
      DATE_FORMAT(p.tgl_kembali_rencana, '%Y-%m-%d') AS tglKembaliRencana,
      DATE_FORMAT(pg.tgl_kembali, '%Y-%m-%d') AS tglKembali,
      pg.kondisi_kembali AS kondisiKembali,
      pg.hari_terlambat AS hariTerlambat,
      CAST(pg.denda AS DECIMAL(10,2)) AS denda,
      pg.status_denda AS statusDenda,
      pg.catatan AS catatan
    FROM pengembalian pg
    JOIN peminjaman p ON p.id_peminjaman = pg.id_peminjaman
    JOIN users u ON u.id_user = p.id_user
    JOIN alat a ON a.id_alat = p.id_alat
    JOIN users pt ON pt.id_user = pg.id_petugas
    WHERE p.id_user = ${idUser}
    ORDER BY pg.id_pengembalian DESC
  `);
  return (rows as unknown as PengembalianItem[]).map((r) => ({
    ...r,
    denda: Number(r.denda),
    hariTerlambat: Number(r.hariTerlambat),
  }));
}

export async function listNotifikasiBarangRusak(): Promise<
  PengembalianItem[]
> {
  const [rows] = await db.execute(sql`
    SELECT
      pg.id_pengembalian AS idPengembalian,
      pg.id_peminjaman AS idPeminjaman,
      p.id_user AS idUser,
      u.nama_lengkap AS namaPeminjam,
      u.email AS emailPeminjam,
      a.nama_alat AS namaAlat,
      a.kode_alat AS kodeAlat,
      p.jumlah AS jumlah,
      pt.nama_lengkap AS namaPetugas,
      DATE_FORMAT(p.tgl_pinjam, '%Y-%m-%d') AS tglPinjam,
      DATE_FORMAT(p.tgl_kembali_rencana, '%Y-%m-%d') AS tglKembaliRencana,
      DATE_FORMAT(pg.tgl_kembali, '%Y-%m-%d') AS tglKembali,
      pg.kondisi_kembali AS kondisiKembali,
      pg.hari_terlambat AS hariTerlambat,
      CAST(pg.denda AS DECIMAL(10,2)) AS denda,
      pg.status_denda AS statusDenda,
      pg.catatan AS catatan
    FROM pengembalian pg
    JOIN peminjaman p ON p.id_peminjaman = pg.id_peminjaman
    JOIN users u ON u.id_user = p.id_user
    JOIN alat a ON a.id_alat = p.id_alat
    JOIN users pt ON pt.id_user = pg.id_petugas
    WHERE pg.kondisi_kembali IN ('rusak ringan', 'rusak berat')
    ORDER BY pg.id_pengembalian DESC
    LIMIT 10
  `);
  return (rows as unknown as PengembalianItem[]).map((r) => ({
    ...r,
    denda: Number(r.denda),
    hariTerlambat: Number(r.hariTerlambat),
  }));
}

export async function lunasiDenda(idPengembalian: number, idActor: number) {
  const [existing] = await db
    .select()
    .from(pengembalian)
    .where(eq(pengembalian.idPengembalian, idPengembalian))
    .limit(1);

  if (!existing) {
    throw new ApiError(404, "NOT_FOUND", "Data pengembalian tidak ditemukan.");
  }
  if (existing.statusDenda !== "belum_lunas") {
    throw new ApiError(
      400,
      "INVALID_STATUS",
      "Denda sudah lunas atau tidak memiliki tagihan denda.",
    );
  }

  await db
    .update(pengembalian)
    .set({ statusDenda: "lunas" })
    .where(eq(pengembalian.idPengembalian, idPengembalian));

  await db.insert(logAktivitas).values({
    idUser: idActor,
    aktivitas: "Pelunasan Denda",
    keterangan: `Denda pengembalian #${idPengembalian} sebesar Rp${Number(existing.denda).toLocaleString("id-ID")} ditandai lunas.`,
  });
}
