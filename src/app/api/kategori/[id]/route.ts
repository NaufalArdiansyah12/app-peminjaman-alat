import { ApiError, readJson, withApiRole } from "@/lib/api";
import { deleteKategori, updateKategori } from "@/services/kategori.service";
import { kategoriSchema } from "@/validators/kategori";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withApiRole(request, ["admin"], async () => {
    const { id } = await context.params;
    const idKategori = Number(id);
    if (!Number.isInteger(idKategori) || idKategori <= 0) {
      throw new ApiError(400, "INVALID_ID", "ID kategori tidak valid.");
    }
    const body = kategoriSchema.parse(await readJson(request));
    await updateKategori(idKategori, body);
    return Response.json({ message: "Kategori berhasil diperbarui." });
  });
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withApiRole(request, ["admin"], async () => {
    const { id } = await context.params;
    const idKategori = Number(id);
    if (!Number.isInteger(idKategori) || idKategori <= 0) {
      throw new ApiError(400, "INVALID_ID", "ID kategori tidak valid.");
    }
    await deleteKategori(idKategori);
    return Response.json({ message: "Kategori berhasil dihapus." });
  });
}
