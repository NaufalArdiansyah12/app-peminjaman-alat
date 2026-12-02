import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Format email tidak valid.").max(100),
  password: z.string().min(1, "Password wajib diisi.").max(255),
});

export const updateProfilSchema = z.object({
  noTelp: z
    .string()
    .trim()
    .max(15, "Nomor telepon maksimal 15 digit.")
    .refine(
      (val) => !val || /^\d{8,15}$/.test(val),
      "Nomor telepon hanya boleh berisi angka (8-15 digit).",
    )
    .optional()
    .nullable(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Password lama wajib diisi."),
    newPassword: z
      .string()
      .min(6, "Password baru minimal 6 karakter.")
      .max(100),
    confirmPassword: z.string().min(1, "Konfirmasi password wajib diisi."),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Konfirmasi password tidak cocok.",
    path: ["confirmPassword"],
  });
