import { AdminUsersClient } from "@/components/admin-users-client";
import { requireRole } from "@/lib/session";
import { listUsers } from "@/services/users.service";

export default async function AdminUsersPage() {
  await requireRole(["admin"]);
  const users = await listUsers();
  return <AdminUsersClient initialUsers={users} />;
}
