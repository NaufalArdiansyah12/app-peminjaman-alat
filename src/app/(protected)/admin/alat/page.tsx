import { AdminAlatClient } from "@/components/admin-alat-client";
import { requireRole } from "@/lib/session";
import { listInventarisAlat } from "@/services/alat.service";
import { listKategori } from "@/services/kategori.service";

export default async function AdminAlatPage() {
  await requireRole(["admin"]);
  const [alat, kategori] = await Promise.all([
    listInventarisAlat(),
    listKategori(),
  ]);
  return <AdminAlatClient initialAlat={alat} kategoriList={kategori} />;
}
