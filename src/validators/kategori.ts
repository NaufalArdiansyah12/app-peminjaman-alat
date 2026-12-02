import { z } from "zod";

export const kategoriSchema = z.object({
  namaKategori: z
    .string()
    .trim()
    .min(2, "Nama kategori minimal 2 karakter.")
    .max(50),
  deskripsi: z.string().trim().max(255).optional().nullable(),
});
