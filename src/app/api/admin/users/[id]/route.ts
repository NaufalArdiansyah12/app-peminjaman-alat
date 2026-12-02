import { ApiError, readJson, withApiRole } from "@/lib/api";
import { resetUserPassword, updateUser } from "@/services/users.service";
import { resetPasswordSchema, updateUserSchema } from "@/validators/users";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withApiRole(request, ["admin"], async () => {
    const { id } = await context.params;
    const idUser = Number(id);
    if (!Number.isInteger(idUser) || idUser <= 0) {
      throw new ApiError(400, "INVALID_ID", "ID pengguna tidak valid.");
    }

    const raw = (await readJson(request)) as Record<string, unknown>;
    if (raw?.action === "reset_password") {
      const data = resetPasswordSchema.parse(raw);
      await resetUserPassword(idUser, data.newPassword);
      return Response.json({ message: "Password pengguna berhasil direset." });
    }

    const data = updateUserSchema.parse(raw);
    await updateUser(idUser, data);
    return Response.json({ message: "Data pengguna berhasil diperbarui." });
  });
}
