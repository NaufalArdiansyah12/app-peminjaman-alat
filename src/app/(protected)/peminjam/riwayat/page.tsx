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

      {data.length === 0 ? (
        <div className="rounded-xl border border-slate-200/80 bg-white px-5 py-12 text-center shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
            <History className="h-6 w-6" />
          </div>
          <p className="text-sm font-semibold text-slate-800">
            Belum ada riwayat pengembalian
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Transaksi yang sudah selesai dikembalikan akan tercatat di sini.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.map((row) => (
            <div
              key={row.idPengembalian}
              className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-colors hover:border-[#F95715]/40"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-mono text-xs text-slate-400">
                      #{row.idPengembalian}
                    </p>
                    <h3 className="mt-0.5 font-semibold text-slate-900">
                      {row.namaAlat}
                    </h3>
                  </div>
                  <StatusBadge value={row.kondisiKembali} />
                </div>

                <div className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Jumlah</span>
                    <span className="font-semibold text-slate-800">
                      {row.jumlah} unit
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Rencana Kembali</span>
                    <span>{row.tglKembaliRencana}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Tgl Kembali Aktual</span>
                    <span>{row.tglKembali}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Keterlambatan</span>
                    <span>{row.hariTerlambat} hari</span>
                  </div>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                <div>
                  <span className="text-slate-400">Denda: </span>
                  <strong className="text-slate-900">
                    Rp{row.denda.toLocaleString("id-ID")}
                  </strong>
                </div>
                <StatusBadge value={row.statusDenda} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
