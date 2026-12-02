import { ApiError, withApiRole } from "@/lib/api";
import { listUnitBarcodes } from "@/services/alat.service";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  return withApiRole(request, ["admin", "petugas"], async () => {
    const { id } = await context.params;
    const idAlat = Number(id);
    if (!Number.isInteger(idAlat) || idAlat <= 0) {
      throw new ApiError(400, "INVALID_ID", "ID alat tidak valid.");
    }
    const data = await listUnitBarcodes(idAlat);
    return Response.json(data);
  });
}
