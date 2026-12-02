import { AdminKategoriClient } from "@/components/admin-kategori-client";
import { requireRole } from "@/lib/session";
import { listKategori } from "@/services/kategori.service";

export default async function AdminKategoriPage() {
  await requireRole(["admin"]);
  const kategori = await listKategori();
  return <AdminKategoriClient initialKategori={kategori} />;
}
