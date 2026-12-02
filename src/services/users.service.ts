import "server-only";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ApiError } from "@/lib/api";
import { hashPassword } from "@/lib/password";
import type { z } from "zod";
import type {
  createUserSchema,
  updateUserSchema,
} from "@/validators/users";

export async function listUsers() {
  return db
    .select({
      idUser: users.idUser,
      namaLengkap: users.namaLengkap,
      email: users.email,
      username: users.username,
      role: users.role,
      noTelp: users.noTelp,
      status: users.status,
      createdAt: users.createdAt,
    })
    .from(users)
    .orderBy(desc(users.idUser));
}

function handleDuplicateUserError(error: unknown): never {
  const err = error as { code?: string; message?: string };
  if (err?.code === "ER_DUP_ENTRY") {
    if (err.message?.includes("uq_users_email")) {
      throw new ApiError(409, "DUPLICATE_EMAIL", "Email sudah terdaftar.");
    }
    if (err.message?.includes("uq_users_username")) {
      throw new ApiError(
        409,
        "DUPLICATE_USERNAME",
        "Username sudah digunakan.",
      );
    }
    throw new ApiError(409, "DUPLICATE_ENTRY", "Email atau username sudah ada.");
  }
  throw error;
}

export async function createUser(data: z.infer<typeof createUserSchema>) {
  try {
    const [result] = await db.insert(users).values({
      namaLengkap: data.namaLengkap,
      email: data.email.toLowerCase(),
      username: data.username,
      password: hashPassword(data.password),
      role: data.role,
      noTelp: data.noTelp || null,
      status: data.status,
    });
    return { idUser: result.insertId };
  } catch (error) {
    handleDuplicateUserError(error);
  }
}

export async function updateUser(
  idUser: number,
  data: z.infer<typeof updateUserSchema>,
) {
  try {
    const [result] = await db
      .update(users)
      .set({
        namaLengkap: data.namaLengkap,
        email: data.email.toLowerCase(),
        username: data.username,
        role: data.role,
        noTelp: data.noTelp || null,
        status: data.status,
      })
      .where(eq(users.idUser, idUser));
    if (result.affectedRows === 0) {
      throw new ApiError(404, "NOT_FOUND", "Pengguna tidak ditemukan.");
    }
  } catch (error) {
    handleDuplicateUserError(error);
  }
}

export async function resetUserPassword(idUser: number, newPassword: string) {
  const [result] = await db
    .update(users)
    .set({ password: hashPassword(newPassword) })
    .where(eq(users.idUser, idUser));
  if (result.affectedRows === 0) {
    throw new ApiError(404, "NOT_FOUND", "Pengguna tidak ditemukan.");
  }
}
