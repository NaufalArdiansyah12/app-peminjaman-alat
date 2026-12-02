import { PeminjamSayaClient } from "@/components/peminjam-saya-client";
import { requireRole } from "@/lib/session";
import {
  listBorrowedUnitsByPeminjaman,
  listPeminjamanByUser,
} from "@/services/peminjaman.service";

export default async function PeminjamSayaPage() {
  const session = await requireRole(["peminjam"]);
  const all = await listPeminjamanByUser(session.user.idUser);
  const data = all.filter((l) => l.status !== "dikembalikan");

  const activeIds = data
    .filter((d) => d.status === "disetujui")
    .map((d) => d.idPeminjaman);
  const borrowedUnitsMap = await listBorrowedUnitsByPeminjaman(activeIds);

  return (
    <PeminjamSayaClient
      data={data}
      borrowedUnitsMap={borrowedUnitsMap}
      peminjamNama={session.user.namaLengkap}
    />
  );
}
