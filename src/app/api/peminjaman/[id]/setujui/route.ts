import { ApiError, readJson, withApiRole } from "@/lib/api";
import { setujuiPeminjaman } from "@/services/peminjaman.service";
import { setujuiPeminjamanSchema } from "@/validators/peminjaman";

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
    const body = setujuiPeminjamanSchema.parse(await readJson(request));
    const result = await setujuiPeminjaman(
      idPeminjaman,
      session.user.idUser,
      body.unitBarcodes,
    );
    return Response.json(result);
  });
}
