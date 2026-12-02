import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { ApiError } from "@/lib/api";
import { hashPassword, verifyPassword } from "@/lib/password";
import type { SessionUser } from "@/lib/session";

export async function loginWithEmail(
  email: string,
  password: string,
): Promise<SessionUser> {
  const [user] = await db
    .select()
    .from(users)
    .where(eq(users.email, email.trim().toLowerCase()))
    .limit(1);

  if (!user || !verifyPassword(password, user.password)) {
    throw new ApiError(
      401,
      "INVALID_CREDENTIALS",
      "Email atau password salah.",
    );
  }

  if (user.status !== "aktif") {
    throw new ApiError(
      403,
      "ACCOUNT_INACTIVE",
      "Akun Anda berstatus nonaktif. Hubungi Administrator untuk mengaktifkan kembali.",
    );
  }

  return {
    idUser: user.idUser,
    namaLengkap: user.namaLengkap,
    email: user.email,
    username: user.username,
    role: user.role,
    noTelp: user.noTelp,
    status: user.status,
  };
}

export async function updateOwnProfile(
  idUser: number,
  noTelp: string | null | undefined,
) {
  await db
    .update(users)
    .set({ noTelp: noTelp || null })
    .where(eq(users.idUser, idUser));
}

export async function changeOwnPassword(
  idUser: number,
  currentPassword: string,
  newPassword: string,
) {
  const [user] = await db
    .select({ idUser: users.idUser, password: users.password })
    .from(users)
    .where(eq(users.idUser, idUser))
    .limit(1);

  if (!user || !verifyPassword(currentPassword, user.password)) {
    throw new ApiError(
      400,
      "WRONG_PASSWORD",
      "Password lama yang Anda masukkan salah.",
    );
  }

  await db
    .update(users)
    .set({ password: hashPassword(newPassword) })
    .where(eq(users.idUser, idUser));
}
