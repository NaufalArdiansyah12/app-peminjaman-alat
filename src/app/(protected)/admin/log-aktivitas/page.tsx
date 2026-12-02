import { Search } from "lucide-react";
import { TablePagination } from "@/components/table-pagination";
import { paginate } from "@/lib/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireRole } from "@/lib/session";
import { listLogAktivitas } from "@/services/laporan.service";

export default async function AdminLogAktivitasPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; startDate?: string; endDate?: string; page?: string }>;
}) {
  await requireRole(["admin"]);
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const logs = await listLogAktivitas({
    q: sp.q,
    startDate: sp.startDate,
    endDate: sp.endDate,
    limit: 200,
  });

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
          Keamanan & Audit
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Audit Trail / Log Aktivitas
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Riwayat aktivitas sistem yang tercatat otomatis pada tabel{" "}
          <code className="text-xs">log_aktivitas</code>.
        </p>
      </div>

      <form className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="min-w-[200px] flex-1 space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">Pencarian</label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
            <Input
              name="q"
              className="pl-9"
              placeholder="Cari aktivitas, keterangan, atau nama..."
              defaultValue={sp.q ?? ""}
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Dari Tanggal
          </label>
          <Input type="date" name="startDate" defaultValue={sp.startDate ?? ""} />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-slate-700">
            Sampai Tanggal
          </label>
          <Input type="date" name="endDate" defaultValue={sp.endDate ?? ""} />
        </div>
        <Button
          type="submit"
          className="h-10 rounded-xl bg-[#F95715] px-5 text-white hover:bg-[#e04b0e]"
        >
          Cari
        </Button>
      </form>

      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Riwayat Log Aktivitas
          </h2>
          <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            {logs.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Waktu</th>
                <th className="px-4 py-3">Aktor</th>
                <th className="px-4 py-3">Aktivitas</th>
                <th className="px-4 py-3">Keterangan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {logs.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Tidak ada log aktivitas ditemukan.
                  </td>
                </tr>
              ) : (
                paginate(logs, page).items.map((log) => (
                  <tr
                    key={log.idLog}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3 font-mono text-xs whitespace-nowrap text-slate-500">
                      {log.waktu}
                    </td>
                    <td className="px-4 py-3">
                      {log.namaUser ? (
                        <span>
                          {log.namaUser}{" "}
                          <span className="text-xs text-slate-400">
                            ({log.roleUser})
                          </span>
                        </span>
                      ) : (
                        <span className="text-slate-400">Sistem</span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {log.aktivitas}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {log.keterangan ?? "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination page={page} totalItems={logs.length} />
        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Menampilkan {logs.length} log aktivitas
        </div>
      </div>
    </div>
  );
}
