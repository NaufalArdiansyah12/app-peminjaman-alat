import { z } from "zod";

export const ajukanPeminjamanSchema = z
  .object({
    idAlat: z.coerce.number().int().positive("Alat wajib dipilih."),
    jumlah: z.coerce
      .number()
      .int()
      .min(1, "Jumlah pinjam minimal 1."),
    tglPinjam: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid."),
    tglKembaliRencana: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid."),
  })
  .refine((d) => d.tglKembaliRencana >= d.tglPinjam, {
    message: "Tanggal kembali rencana harus >= tanggal pinjam.",
    path: ["tglKembaliRencana"],
  });

export const tolakPeminjamanSchema = z.object({
  catatan: z
    .string()
    .trim()
    .min(3, "Catatan alasan penolakan minimal 3 karakter.")
    .max(255),
});

export const prosesPengembalianSchema = z.object({
  tglKembali: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal kembali tidak valid."),
  kondisiKembali: z.enum(["baik", "rusak ringan", "rusak berat"]),
  catatan: z.string().trim().max(255).optional().nullable(),
  returnedBarcodes: z.array(z.string().trim().min(1)).optional(),
});

export const setujuiPeminjamanSchema = z.object({
  unitBarcodes: z
    .array(z.string().trim().min(1))
    .min(1, "Scan barcode unit barang terlebih dahulu."),
});
