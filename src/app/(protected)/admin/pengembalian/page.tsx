import { AdminPengembalianClient } from "@/components/admin-pengembalian-client";
import { requireRole } from "@/lib/session";
import { listPengembalianAll } from "@/services/pengembalian.service";

export default async function AdminPengembalianPage() {
  await requireRole(["admin"]);
  const data = await listPengembalianAll();
  return <AdminPengembalianClient initialData={data} />;
}
