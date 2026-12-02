import { History } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { requireRole } from "@/lib/session";
import { listPengembalianByUser } from "@/services/pengembalian.service";

export default async function PeminjamRiwayatPage() {
  const session = await requireRole(["peminjam"]);
  const data = await listPengembalianByUser(session.user.idUser);

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
          Riwayat Peminjaman
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Riwayat Pengembalian & Denda
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Histori peminjaman Anda yang telah dikembalikan beserta rincian denda.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Histori Pengembalian
          </h2>
          <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            {data.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Alat</th>
                <th className="px-4 py-3">Jumlah</th>
                <th className="px-4 py-3">Rencana Kembali</th>
                <th className="px-4 py-3">Tgl Kembali</th>
                <th className="px-4 py-3">Kondisi</th>
                <th className="px-4 py-3">Terlambat</th>
                <th className="px-4 py-3">Denda</th>
                <th className="px-5 py-3">Status Denda</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={9} className="px-5 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <History className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-800">
                        Belum ada riwayat pengembalian
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Transaksi yang sudah selesai dikembalikan akan tercatat di sini.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                data.map((row) => (
                  <tr
                    key={row.idPengembalian}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                      #{row.idPengembalian}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {row.namaAlat}
                    </td>
                    <td className="px-4 py-3.5">{row.jumlah}</td>
                    <td className="px-4 py-3.5">{row.tglKembaliRencana}</td>
                    <td className="px-4 py-3.5">{row.tglKembali}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={row.kondisiKembali} />
                    </td>
                    <td className="px-4 py-3.5">{row.hariTerlambat} hari</td>
                    <td className="px-4 py-3.5 font-medium">
                      Rp{row.denda.toLocaleString("id-ID")}
                    </td>
                    <td className="px-5 py-3.5">
                      <StatusBadge value={row.statusDenda} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3 text-xs text-slate-500">
          Menampilkan {data.length} riwayat pengembalian
        </div>
      </div>
    </div>
  );
}
