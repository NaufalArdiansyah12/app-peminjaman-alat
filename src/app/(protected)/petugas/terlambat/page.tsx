import { AlertTriangle } from "lucide-react";
import { TablePagination } from "@/components/table-pagination";
import { paginate } from "@/lib/pagination";
import { requireRole } from "@/lib/session";
import { listPeminjamanTerlambat } from "@/services/peminjaman.service";

export default async function PetugasTerlambatPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  await requireRole(["petugas"]);
  const overdue = await listPeminjamanTerlambat();
  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam) || 1);
  const paged = paginate(overdue, page);

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
          Monitoring Keterlambatan
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Daftar Peminjaman Terlambat
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Daftar peminjaman aktif yang melewati tanggal rencana kembali.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Peminjaman Overdue
          </h2>
          <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-600">
            {overdue.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Peminjam</th>
                <th className="px-4 py-3">Kontak (No. Telp)</th>
                <th className="px-4 py-3">Alat</th>
                <th className="px-4 py-3">Jml</th>
                <th className="px-4 py-3">Rencana Kembali</th>
                <th className="px-4 py-3">Terlambat</th>
                <th className="px-5 py-3">Estimasi Denda</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {overdue.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <AlertTriangle className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-800">
                        Tidak ada peminjaman yang terlambat
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Seluruh peminjaman aktif masih dalam batas waktu pengembalian.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paged.items.map((item) => (
                  <tr
                    key={item.idPeminjaman}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                      #{item.idPeminjaman}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {item.namaPeminjam}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {item.noTelpPeminjam ?? "-"}
                    </td>
                    <td className="px-4 py-3.5">{item.namaAlat}</td>
                    <td className="px-4 py-3.5">{item.jumlah}</td>
                    <td className="px-4 py-3.5">{item.tglKembaliRencana}</td>
                    <td className="px-4 py-3.5 font-semibold text-rose-600">
                      {item.hariTerlambat} hari
                    </td>
                    <td className="px-5 py-3.5 font-bold text-rose-700">
                      Rp{item.estimasiDenda.toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination page={paged.page} totalItems={overdue.length} />
        <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3 text-xs text-slate-500">
          Menampilkan {overdue.length} peminjaman terlambat
        </div>
      </div>
    </div>
  );
}
