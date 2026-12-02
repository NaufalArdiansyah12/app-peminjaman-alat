import { PetugasPengembalianClient } from "@/components/petugas-pengembalian-client";
import { requireRole } from "@/lib/session";
import {
  listBorrowedUnitsByPeminjaman,
  listPeminjamanAll,
} from "@/services/peminjaman.service";
import { listPengembalianAll } from "@/services/pengembalian.service";

export default async function PetugasPengembalianPage() {
  await requireRole(["petugas"]);
  const [aktifPinjam, riwayatKembali] = await Promise.all([
    listPeminjamanAll({ status: "disetujui" }),
    listPengembalianAll(),
  ]);

  const borrowedUnitsMap = await listBorrowedUnitsByPeminjaman(
    aktifPinjam.map((p) => p.idPeminjaman),
  );

  return (
    <PetugasPengembalianClient
      aktifPinjam={aktifPinjam}
      riwayatKembali={riwayatKembali}
      borrowedUnitsMap={borrowedUnitsMap}
    />
  );
}
