import { ApiError, readJson, withApiRole } from "@/lib/api";
import { tolakPeminjaman } from "@/services/peminjaman.service";
import { tolakPeminjamanSchema } from "@/validators/peminjaman";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withApiRole(request, ["petugas"], async (session) => {
    const { id } = await context.params;
    const idPeminjaman = Number(id);
    if (!Number.isInteger(idPeminjaman) || idPeminjaman <= 0) {
      throw new ApiError(400, "INVALID_ID", "ID peminjaman tidak valid.");
    }
    const body = tolakPeminjamanSchema.parse(await readJson(request));
    await tolakPeminjaman(idPeminjaman, session.user.idUser, body.catatan);
    return Response.json({ message: "Pengajuan peminjaman ditolak." });
  });
}
