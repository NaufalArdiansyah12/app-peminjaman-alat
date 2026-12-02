import { z } from "zod";

export const createUserSchema = z.object({
  namaLengkap: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(100),
  email: z.string().trim().email("Format email tidak valid.").max(100),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter.")
    .max(50)
    .regex(
      /^[a-zA-Z0-9_.-]+$/,
      "Username hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.",
    ),
  password: z.string().min(6, "Password minimal 6 karakter.").max(100),
  role: z.enum(["admin", "petugas", "peminjam"]),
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
  status: z.enum(["aktif", "nonaktif"]).default("aktif"),
});

export const updateUserSchema = z.object({
  namaLengkap: z
    .string()
    .trim()
    .min(2, "Nama lengkap minimal 2 karakter.")
    .max(100),
  email: z.string().trim().email("Format email tidak valid.").max(100),
  username: z
    .string()
    .trim()
    .min(3, "Username minimal 3 karakter.")
    .max(50)
    .regex(/^[a-zA-Z0-9_.-]+$/),
  role: z.enum(["admin", "petugas", "peminjam"]),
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
  status: z.enum(["aktif", "nonaktif"]),
});

export const resetPasswordSchema = z.object({
  newPassword: z.string().min(6, "Password baru minimal 6 karakter.").max(100),
});
