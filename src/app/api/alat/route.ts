import { readJson, withApiRole, withApiSession } from "@/lib/api";
import { createAlat, listInventarisAlat } from "@/services/alat.service";
import { alatSchema } from "@/validators/alat";

export async function GET(request: Request) {
  return withApiSession(request, async () => {
    const data = await listInventarisAlat();
    return Response.json({ alat: data });
  });
}

export async function POST(request: Request) {
  return withApiRole(request, ["admin"], async () => {
    const body = alatSchema.parse(await readJson(request));
    const created = await createAlat(body);
    return Response.json(created, { status: 201 });
  });
}
