import { ApiError, withApiRole } from "@/lib/api";
import { lunasiDenda } from "@/services/pengembalian.service";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withApiRole(request, ["admin", "petugas"], async (session) => {
    const { id } = await context.params;
    const idPengembalian = Number(id);
    if (!Number.isInteger(idPengembalian) || idPengembalian <= 0) {
      throw new ApiError(400, "INVALID_ID", "ID pengembalian tidak valid.");
    }
    await lunasiDenda(idPengembalian, session.user.idUser);
    return Response.json({ message: "Denda berhasil ditandai lunas." });
  });
}
