import { NextResponse } from "next/server";
import { assertSameOrigin, handleApiError, readJson } from "@/lib/api";
import { ROLE_HOME_PATH } from "@/lib/permissions";
import {
  createSessionToken,
  SESSION_COOKIE_NAME,
  sessionCookieOptions,
} from "@/lib/session";
import { loginWithEmail } from "@/services/auth.service";
import { loginSchema } from "@/validators/auth";

export async function POST(request: Request) {
  try {
    assertSameOrigin(request);
    const body = loginSchema.parse(await readJson(request));
    const user = await loginWithEmail(body.email, body.password);
    const token = createSessionToken(user.idUser);

    const response = NextResponse.json({
      user,
      redirectTo: ROLE_HOME_PATH[user.role],
    });
    response.cookies.set(SESSION_COOKIE_NAME, token, sessionCookieOptions());
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
