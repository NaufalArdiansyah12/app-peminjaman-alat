import { z } from "zod";

export const alatSchema = z.object({
  idKategori: z.coerce.number().int().positive("Kategori wajib dipilih."),
  kodeAlat: z.string().trim().max(20).optional(),
  barcode: z
    .string()
    .trim()
    .max(30, "Barcode pabrik maksimal 30 digit angka.")
    .optional()
    .default("")
    .refine(
      (value) => value === "" || (value.length >= 2 && /^\d+$/.test(value)),
      "Barcode pabrik harus 2-30 digit angka.",
    ),
  namaAlat: z.string().trim().min(2, "Nama alat wajib diisi.").max(100),
  stok: z.coerce
    .number()
    .int("Stok harus berupa bilangan bulat.")
    .min(0, "Stok tidak boleh kurang dari 0."),
  kondisi: z.enum(["baik", "rusak ringan", "rusak berat"]).default("baik"),
  gambar: z
    .string()
    .max(1_400_000, "Ukuran gambar terlalu besar (maksimal ±1 MB).")
    .optional()
    .nullable()
    .refine(
      (value) =>
        !value ||
        value === "" ||
        /^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/.test(value),
      "Format gambar tidak valid. Gunakan PNG, JPG, atau WEBP.",
    ),
  keterangan: z.string().trim().max(255).optional().nullable(),
});
