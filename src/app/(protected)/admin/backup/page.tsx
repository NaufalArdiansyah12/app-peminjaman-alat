import { AdminBackupClient } from "@/components/admin-backup-client";
import { requireRole } from "@/lib/session";
import { getDatabaseSummary } from "@/services/backup.service";

export default async function AdminBackupPage() {
  await requireRole(["admin"]);
  const summaries = await getDatabaseSummary();

  return <AdminBackupClient summaries={summaries} />;
}
