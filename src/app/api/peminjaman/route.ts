import { readJson, withApiRole, withApiSession } from "@/lib/api";
import {
  ajukanPeminjaman,
  listPeminjamanAll,
  listPeminjamanByUser,
} from "@/services/peminjaman.service";
import { ajukanPeminjamanSchema } from "@/validators/peminjaman";

export async function GET(request: Request) {
  return withApiSession(request, async (session) => {
    if (session.user.role === "peminjam") {
      const data = await listPeminjamanByUser(session.user.idUser);
      return Response.json({ peminjaman: data });
    }
    const url = new URL(request.url);
    const data = await listPeminjamanAll({
      status: url.searchParams.get("status") ?? undefined,
      startDate: url.searchParams.get("startDate") ?? undefined,
      endDate: url.searchParams.get("endDate") ?? undefined,
    });
    return Response.json({ peminjaman: data });
  });
}

export async function POST(request: Request) {
  return withApiRole(request, ["peminjam"], async (session) => {
    const body = ajukanPeminjamanSchema.parse(await readJson(request));
    const created = await ajukanPeminjaman(session.user.idUser, body);
    return Response.json(created, { status: 201 });
  });
}
