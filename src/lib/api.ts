import "server-only";
import { ZodError } from "zod";
import { env } from "@/lib/env";
import { hasRole, type AppRole } from "@/lib/permissions";
import {
  getSessionFromToken,
  parseCookieValue,
  SESSION_COOKIE_NAME,
  type AppSession,
} from "@/lib/session";

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

export function assertSameOrigin(request: Request) {
  if (!["GET", "HEAD", "OPTIONS"].includes(request.method)) {
    const origin = request.headers.get("origin");
    const expectedOrigin = new URL(env.BETTER_AUTH_URL).origin;
    if (
      origin !== expectedOrigin ||
      request.headers.get("sec-fetch-site") === "cross-site"
    ) {
      throw new ApiError(
        403,
        "FORBIDDEN_ORIGIN",
        "Permintaan ditolak karena origin tidak sesuai.",
      );
    }
  }
}

export function handleApiError(error: unknown): Response {
  let response: Response;
  if (error instanceof ApiError) {
    response = Response.json(
      { error: { code: error.code, message: error.message } },
      { status: error.status },
    );
  } else if (error instanceof ZodError) {
    response = Response.json(
      {
        error: {
          code: "VALIDATION_ERROR",
          message: "Periksa kembali data yang dikirim.",
          details: error.issues.map((issue) => ({
            field: issue.path.join("."),
            message: issue.message,
          })),
        },
      },
      { status: 422 },
    );
  } else {
    console.error(
      "Unexpected API failure:",
      error instanceof Error ? error.message : "UnknownError",
    );
    response = Response.json(
      {
        error: {
          code: "INTERNAL_ERROR",
          message: "Terjadi kesalahan pada server. Silakan coba lagi.",
        },
      },
      { status: 500 },
    );
  }
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}

export async function withApiSession(
  request: Request,
  handler: (session: AppSession) => Promise<Response>,
) {
  try {
    const token = parseCookieValue(
      request.headers.get("cookie"),
      SESSION_COOKIE_NAME,
    );
    const session = await getSessionFromToken(token);
    if (!session) {
      throw new ApiError(
        401,
        "UNAUTHORIZED",
        "Silakan login terlebih dahulu.",
      );
    }

    assertSameOrigin(request);
    const response = await handler(session);
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}

export function withApiRole(
  request: Request,
  allowedRoles: readonly AppRole[],
  handler: (session: AppSession) => Promise<Response>,
) {
  return withApiSession(request, async (session) => {
    if (!hasRole(session.user.role, allowedRoles)) {
      throw new ApiError(
        403,
        "FORBIDDEN",
        "Anda tidak memiliki hak akses untuk melakukan aksi ini.",
      );
    }
    return handler(session);
  });
}

export async function readJson(request: Request): Promise<unknown> {
  const contentType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (contentType !== "application/json") {
    throw new ApiError(
      415,
      "UNSUPPORTED_MEDIA_TYPE",
      "Gunakan Content-Type application/json.",
    );
  }
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "INVALID_JSON", "Format JSON tidak valid.");
  }
}
