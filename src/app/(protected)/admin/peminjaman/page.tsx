import Link from "next/link";
import { StatusBadge } from "@/components/status-badge";
import { TablePagination } from "@/components/table-pagination";
import { paginate } from "@/lib/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireRole } from "@/lib/session";
import { cn } from "@/lib/utils";
import { listPeminjamanAll } from "@/services/peminjaman.service";

export default async function AdminPeminjamanPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; startDate?: string; endDate?: string; page?: string }>;
}) {
  await requireRole(["admin"]);
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page) || 1);
  const [data, allData] = await Promise.all([
    listPeminjamanAll({
      status: sp.status,
      startDate: sp.startDate,
      endDate: sp.endDate,
    }),
    listPeminjamanAll(),
  ]);

  const statusTabs = [
    { key: "", label: `Semua (${allData.length})` },
    {
      key: "menunggu",
      label: `Menunggu (${allData.filter((d) => d.status === "menunggu").length})`,
    },
    {
      key: "disetujui",
      label: `Disetujui (${allData.filter((d) => d.status === "disetujui").length})`,
    },
    {
      key: "ditolak",
      label: `Ditolak (${allData.filter((d) => d.status === "ditolak").length})`,
    },
    {
      key: "dikembalikan",
      label: `Dikembalikan (${allData.filter((d) => d.status === "dikembalikan").length})`,
    },
  ];

  const activeStatus = sp.status ?? "";

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
          Transaksi Lab
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Monitoring Peminjaman
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Pantau seluruh transaksi peminjaman dari semua peminjam.
        </p>
      </div>

      {/* Status pill tabs & date filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {statusTabs.map((tab) => (
            <Link
              key={tab.key}
              href={tab.key ? `/admin/peminjaman?status=${tab.key}` : "/admin/peminjaman"}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                activeStatus === tab.key
                  ? "border-[#F95715] bg-[#FFF1EB] text-[#EA580C]"
                  : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
              )}
            >
              {tab.label}
            </Link>
          ))}
        </div>

        <form className="flex flex-wrap items-center gap-2">
          {activeStatus && (
            <input type="hidden" name="status" value={activeStatus} />
          )}
          <Input
            type="date"
            name="startDate"
            className="w-auto bg-white"
            defaultValue={sp.startDate ?? ""}
          />
          <span className="text-xs text-slate-400">s.d.</span>
          <Input
            type="date"
            name="endDate"
            className="w-auto bg-white"
            defaultValue={sp.endDate ?? ""}
          />
          <Button
            type="submit"
            className="h-10 rounded-xl bg-[#F95715] px-4 text-white hover:bg-[#e04b0e]"
          >
            Filter
          </Button>
        </form>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Daftar Transaksi Peminjaman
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
                <th className="px-4 py-3">Peminjam</th>
                <th className="px-4 py-3">Alat</th>
                <th className="px-4 py-3">Jumlah</th>
                <th className="px-4 py-3">Tgl Pinjam</th>
                <th className="px-4 py-3">Rencana Kembali</th>
                <th className="px-4 py-3">Petugas</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Catatan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Tidak ada data peminjaman yang sesuai filter.
                  </td>
                </tr>
              ) : (
                paginate(data, page).items.map((row) => (
                  <tr
                    key={row.idPeminjaman}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      #{row.idPeminjaman}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {row.namaPeminjam}
                    </td>
                    <td className="px-4 py-3">
                      {row.namaAlat}{" "}
                      <span className="font-mono text-xs text-slate-400">
                        ({row.kodeAlat})
                      </span>
                    </td>
                    <td className="px-4 py-3">{row.jumlah}</td>
                    <td className="px-4 py-3">{row.tglPinjam}</td>
                    <td className="px-4 py-3">{row.tglKembaliRencana}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {row.namaPetugas ?? "-"}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={row.status} />
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {row.catatan ?? "-"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination page={page} totalItems={data.length} />
        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Menampilkan {data.length} transaksi peminjaman
        </div>
      </div>
    </div>
  );
}
