import "server-only";
import { asc, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { alat, kategori } from "@/db/schema";
import { ApiError } from "@/lib/api";
import type { z } from "zod";
import type { kategoriSchema } from "@/validators/kategori";

export async function listKategori() {
  return db
    .select({
      idKategori: kategori.idKategori,
      namaKategori: kategori.namaKategori,
      deskripsi: kategori.deskripsi,
      jumlahAlat: sql<number>`COUNT(${alat.idAlat})`.mapWith(Number),
    })
    .from(kategori)
    .leftJoin(alat, eq(kategori.idKategori, alat.idKategori))
    .groupBy(kategori.idKategori, kategori.namaKategori, kategori.deskripsi)
    .orderBy(asc(kategori.namaKategori));
}

export async function createKategori(data: z.infer<typeof kategoriSchema>) {
  try {
    const [result] = await db.insert(kategori).values({
      namaKategori: data.namaKategori,
      deskripsi: data.deskripsi || null,
    });
    return { idKategori: result.insertId };
  } catch (error) {
    const err = error as { code?: string };
    if (err?.code === "ER_DUP_ENTRY") {
      throw new ApiError(
        409,
        "DUPLICATE_KATEGORI",
        "Nama kategori sudah ada.",
      );
    }
    throw error;
  }
}

export async function updateKategori(
  idKategori: number,
  data: z.infer<typeof kategoriSchema>,
) {
  try {
    const [result] = await db
      .update(kategori)
      .set({
        namaKategori: data.namaKategori,
        deskripsi: data.deskripsi || null,
      })
      .where(eq(kategori.idKategori, idKategori));
    if (result.affectedRows === 0) {
      throw new ApiError(404, "NOT_FOUND", "Kategori tidak ditemukan.");
    }
  } catch (error) {
    const err = error as { code?: string };
    if (err?.code === "ER_DUP_ENTRY") {
      throw new ApiError(
        409,
        "DUPLICATE_KATEGORI",
        "Nama kategori sudah ada.",
      );
    }
    throw error;
  }
}

export async function deleteKategori(idKategori: number) {
  try {
    const [result] = await db
      .delete(kategori)
      .where(eq(kategori.idKategori, idKategori));
    if (result.affectedRows === 0) {
      throw new ApiError(404, "NOT_FOUND", "Kategori tidak ditemukan.");
    }
  } catch (error) {
    const err = error as { code?: string };
    if (err?.code === "ER_ROW_IS_REFERENCED_2") {
      throw new ApiError(
        409,
        "CATEGORY_IN_USE",
        "Kategori tidak dapat dihapus karena masih digunakan oleh data alat.",
      );
    }
    throw error;
  }
}
