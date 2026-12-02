import { readJson, withApiSession } from "@/lib/api";
import {
  changeOwnPassword,
  updateOwnProfile,
} from "@/services/auth.service";
import {
  changePasswordSchema,
  updateProfilSchema,
} from "@/validators/auth";

export async function GET(request: Request) {
  return withApiSession(request, async (session) =>
    Response.json({ user: session.user }),
  );
}

export async function PATCH(request: Request) {
  return withApiSession(request, async (session) => {
    const raw = (await readJson(request)) as Record<string, unknown>;
    if (raw?.action === "change_password") {
      const data = changePasswordSchema.parse(raw);
      await changeOwnPassword(
        session.user.idUser,
        data.currentPassword,
        data.newPassword,
      );
      return Response.json({ message: "Password berhasil diperbarui." });
    }
    const data = updateProfilSchema.parse(raw);
    await updateOwnProfile(session.user.idUser, data.noTelp);
    return Response.json({ message: "Profil berhasil diperbarui." });
  });
}
