import { ApiError, readJson, withApiRole } from "@/lib/api";
import { deleteAlat, updateAlat } from "@/services/alat.service";
import { alatSchema } from "@/validators/alat";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withApiRole(request, ["admin"], async () => {
    const { id } = await context.params;
    const idAlat = Number(id);
    if (!Number.isInteger(idAlat) || idAlat <= 0) {
      throw new ApiError(400, "INVALID_ID", "ID alat tidak valid.");
    }
    const body = alatSchema.parse(await readJson(request));
    await updateAlat(idAlat, body);
    return Response.json({ message: "Data alat berhasil diperbarui." });
  });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withApiRole(request, ["admin"], async () => {
    const { id } = await context.params;
    const idAlat = Number(id);
    if (!Number.isInteger(idAlat) || idAlat <= 0) {
      throw new ApiError(400, "INVALID_ID", "ID alat tidak valid.");
    }
    await deleteAlat(idAlat);
    return Response.json({ message: "Alat berhasil dihapus." });
  });
}
