import { readJson, withApiRole, withApiSession } from "@/lib/api";
import { createKategori, listKategori } from "@/services/kategori.service";
import { kategoriSchema } from "@/validators/kategori";

export async function GET(request: Request) {
  return withApiSession(request, async () => {
    const data = await listKategori();
    return Response.json({ kategori: data });
  });
}

export async function POST(request: Request) {
  return withApiRole(request, ["admin"], async () => {
    const body = kategoriSchema.parse(await readJson(request));
    const created = await createKategori(body);
    return Response.json(created, { status: 201 });
  });
}
