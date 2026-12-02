import Link from "next/link";
import { AlertTriangle, CheckSquare, Clock, PackageCheck } from "lucide-react";
import { requireRole } from "@/lib/session";
import { getPetugasDashboardStats } from "@/services/laporan.service";
import { listPeminjamanAll } from "@/services/peminjaman.service";

export default async function PetugasDashboardPage() {
  await requireRole(["petugas"]);
  const [stats, disetujui] = await Promise.all([
    getPetugasDashboardStats(),
    listPeminjamanAll({ status: "disetujui" }),
  ]);

  const today = new Date().toISOString().slice(0, 10);
  const jatuhTempoHariIni = disetujui.filter(
    (p) => p.tglKembaliRencana === today,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
            Operasional Petugas
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Operasional
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau antrean pengajuan, jatuh tempo hari ini, dan proses pengembalian.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/petugas/pengembalian"
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Proses Pengembalian
          </Link>
          <Link
            href="/petugas/pengajuan"
            className="inline-flex h-9 items-center rounded-lg bg-[#F95715] px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#e04b0e]"
          >
            Verifikasi Pengajuan
          </Link>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <CheckSquare className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Antrean Menunggu
              </p>
              <p className="text-xl font-bold text-slate-900">
                {stats.menunggu}
              </p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Perlu verifikasi petugas
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Sedang Dipinjam
              </p>
              <p className="text-xl font-bold text-slate-900">
                {stats.dipinjam}
              </p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Transaksi aktif berjalan
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Jatuh Tempo Hari Ini
              </p>
              <p className="text-xl font-bold text-slate-900">
                {stats.jatuhTempoHariIni}
              </p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Jadwal kembali {today}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Terlambat (Overdue)
              </p>
              <p className="text-xl font-bold text-rose-600">
                {stats.terlambat}
              </p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            <Link
              href="/petugas/terlambat"
              className="font-medium text-[#EA580C] hover:underline"
            >
              Lihat daftar keterlambatan →
            </Link>
          </p>
        </div>
      </div>

      {/* Table Card: Jatuh Tempo Hari Ini */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Peminjaman Jatuh Tempo Hari Ini ({today})
          </h2>
          <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            {jatuhTempoHariIni.length}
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
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {jatuhTempoHariIni.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-sm text-slate-500"
                  >
                    Tidak ada peminjaman yang jatuh tempo hari ini.
                  </td>
                </tr>
              ) : (
                jatuhTempoHariIni.map((item) => (
                  <tr
                    key={item.idPeminjaman}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      #{item.idPeminjaman}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {item.namaPeminjam}
                    </td>
                    <td className="px-4 py-3">{item.namaAlat}</td>
                    <td className="px-4 py-3">{item.jumlah} unit</td>
                    <td className="px-4 py-3 text-right">
                      <Link
                        href="/petugas/pengembalian"
                        className="inline-flex h-8 items-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
                      >
                        Proses Kembali
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
