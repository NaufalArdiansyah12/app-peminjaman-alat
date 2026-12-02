import { readJson, withApiRole } from "@/lib/api";
import { createUser, listUsers } from "@/services/users.service";
import { createUserSchema } from "@/validators/users";

export async function GET(request: Request) {
  return withApiRole(request, ["admin"], async () => {
    const data = await listUsers();
    return Response.json({ users: data });
  });
}

export async function POST(request: Request) {
  return withApiRole(request, ["admin"], async () => {
    const body = createUserSchema.parse(await readJson(request));
    const created = await createUser(body);
    return Response.json(created, { status: 201 });
  });
}
