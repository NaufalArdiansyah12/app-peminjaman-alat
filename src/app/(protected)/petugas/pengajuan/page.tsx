import { PetugasPengajuanClient } from "@/components/petugas-pengajuan-client";
import { requireRole } from "@/lib/session";
import { listPeminjamanAll } from "@/services/peminjaman.service";

export default async function PetugasPengajuanPage() {
  const session = await requireRole(["petugas"]);
  const menunggu = await listPeminjamanAll({ status: "menunggu" });
  return (
    <PetugasPengajuanClient
      initialData={menunggu}
      petugasNama={session.user.namaLengkap}
    />
  );
}
