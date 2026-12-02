import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { env } from "@/lib/env";
import { hasRole, type AppRole } from "@/lib/permissions";

export const SESSION_COOKIE_NAME = "rpl_inv_session";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

export interface SessionUser {
  idUser: number;
  namaLengkap: string;
  email: string;
  username: string;
  role: AppRole;
  noTelp: string | null;
  status: "aktif" | "nonaktif";
}

export interface AppSession {
  user: SessionUser;
}

function signPayload(payloadB64: string): string {
  return createHmac("sha256", env.BETTER_AUTH_SECRET)
    .update(payloadB64)
    .digest("base64url");
}

export function createSessionToken(idUser: number): string {
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  const payloadB64 = Buffer.from(JSON.stringify({ idUser, exp })).toString(
    "base64url",
  );
  const sig = signPayload(payloadB64);
  return `${payloadB64}.${sig}`;
}

export function verifySessionToken(
  token: string | undefined,
): { idUser: number; exp: number } | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sig] = parts;
  const expectedSig = signPayload(payloadB64);

  const a = Buffer.from(sig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8"),
    ) as { idUser?: unknown; exp?: unknown };
    if (
      typeof parsed.idUser !== "number" ||
      !Number.isInteger(parsed.idUser) ||
      parsed.idUser <= 0 ||
      typeof parsed.exp !== "number" ||
      parsed.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return { idUser: parsed.idUser, exp: parsed.exp };
  } catch {
    return null;
  }
}

export function parseCookieValue(
  cookieHeader: string | null,
  name: string,
): string | undefined {
  if (!cookieHeader) return undefined;
  for (const part of cookieHeader.split(";")) {
    const idx = part.indexOf("=");
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    if (key === name) {
      return decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return undefined;
}

export async function getSessionFromToken(
  token: string | undefined,
): Promise<AppSession | null> {
  const payload = verifySessionToken(token);
  if (!payload) return null;

  const [row] = await db
    .select({
      idUser: users.idUser,
      namaLengkap: users.namaLengkap,
      email: users.email,
      username: users.username,
      role: users.role,
      noTelp: users.noTelp,
      status: users.status,
    })
    .from(users)
    .where(eq(users.idUser, payload.idUser))
    .limit(1);

  if (!row || row.status !== "aktif") return null;

  return { user: row };
}

export const getSession = cache(async (): Promise<AppSession | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  return getSessionFromToken(token);
});

export async function requireSession(): Promise<AppSession> {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}

export async function requireRole(
  allowedRoles: readonly AppRole[],
): Promise<AppSession> {
  const session = await requireSession();
  if (!hasRole(session.user.role, allowedRoles)) {
    redirect("/forbidden");
  }
  return session;
}

export function sessionCookieOptions(maxAge = SESSION_TTL_SECONDS) {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge,
  };
}
