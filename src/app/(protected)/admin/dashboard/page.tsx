import Link from "next/link";
import {
  AlertTriangle,
  Boxes,
  CheckCircle2,
  Clock,
  Coins,
  FolderKanban,
  PackageCheck,
  Users,
  Wrench,
} from "lucide-react";
import { DashboardLineChart } from "@/components/dashboard-line-chart";
import { StatusBadge } from "@/components/status-badge";
import { requireRole } from "@/lib/session";
import {
  getAdminDashboardStats,
  listLogAktivitas,
} from "@/services/laporan.service";
import { listNotifikasiBarangRusak } from "@/services/pengembalian.service";

export default async function AdminDashboardPage() {
  await requireRole(["admin"]);
  const [stats, recentLogs, damagedReturns] = await Promise.all([
    getAdminDashboardStats(),
    listLogAktivitas({ limit: 5 }),
    listNotifikasiBarangRusak(),
  ]);

  const maxTopUnit = Math.max(
    1,
    ...stats.topAlatDipinjam.map((a) => a.totalUnit),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
            Ringkasan Sistem
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Dashboard Admin
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Ringkasan inventaris, statistik peminjaman alat, denda, dan notifikasi lab RPL.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/alat"
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Kelola Alat
          </Link>
          <Link
            href="/admin/laporan"
            className="inline-flex h-9 items-center rounded-lg bg-[#F95715] px-4 text-sm font-medium text-white transition-colors hover:bg-[#e04b0e]"
          >
            Laporan & Ekspor
          </Link>
        </div>
      </div>

      {/* Baris 1: 4 Kartu KPI Utama */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#F95715]">
                <Boxes className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Total Aset Lab
                </p>
                <p className="text-xl font-bold text-slate-900">
                  {stats.totalAset}
                </p>
              </div>
            </div>
            <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
              {stats.stokTersedia} siap
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <PackageCheck className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Sedang Dipinjam
                </p>
                <p className="text-xl font-bold text-slate-900">
                  {stats.sedangDipinjam}
                </p>
              </div>
            </div>
            <span className="rounded-md bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700">
              {stats.totalTransaksi} tx
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                <Clock className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Pengajuan Menunggu
                </p>
                <p className="text-xl font-bold text-slate-900">
                  {stats.pengajuanMenunggu}
                </p>
              </div>
            </div>
            <span className="rounded-md bg-purple-50 px-2 py-0.5 text-xs font-medium text-purple-700">
              {stats.totalDikembalikan} selesai
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Coins className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">Total Denda</p>
                <p className="text-xl font-bold text-slate-900">
                  Rp{stats.totalDenda.toLocaleString("id-ID")}
                </p>
              </div>
            </div>
            <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
              Rp{stats.dendaBelumLunas.toLocaleString("id-ID")}
            </span>
          </div>
        </div>
      </div>

      {/* Baris 2: 4 Kartu KPI Tambahan */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <FolderKanban className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Jenis Alat & Kategori
                </p>
                <p className="text-xl font-bold text-slate-900">
                  {stats.totalJenisAlat} alat
                </p>
              </div>
            </div>
            <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700">
              {stats.totalKategori} kategori
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                <Users className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Pengguna Aktif
                </p>
                <p className="text-xl font-bold text-slate-900">
                  {stats.penggunaAktif} / {stats.totalPengguna}
                </p>
              </div>
            </div>
            <Link
              href="/admin/users"
              className="text-xs font-medium text-[#EA580C] hover:underline"
            >
              Kelola
            </Link>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Pinjaman Terlambat
                </p>
                <p className="text-xl font-bold text-rose-600">
                  {stats.terlambatAktif}
                </p>
              </div>
            </div>
            <span className="rounded-md bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
              Overdue
            </span>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Wrench className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Alat Kondisi Rusak
                </p>
                <p className="text-xl font-bold text-slate-900">
                  {stats.alatRusak}
                </p>
              </div>
            </div>
            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700">
              Perlu cek
            </span>
          </div>
        </div>
      </div>

      {/* Baris 3: Grafik Line Alat Dipinjam + Top 5 Alat Terpopuler */}
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <DashboardLineChart data={stats.grafikAlatDipinjam} />
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Alat Paling Sering Dipinjam
            </h2>
            <Link
              href="/admin/alat"
              className="text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Semua →
            </Link>
          </div>
          {stats.topAlatDipinjam.length === 0 ? (
            <p className="text-sm text-slate-500">
              Belum ada data peminjaman alat.
            </p>
          ) : (
            <div className="space-y-4">
              {stats.topAlatDipinjam.map((item, idx) => (
                <div key={item.kodeAlat} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span className="truncate font-medium text-slate-800">
                      {idx + 1}. {item.namaAlat}
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-[#EA580C]">
                      {item.totalUnit} unit ({item.totalTransaksi}x)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#F95715]"
                      style={{
                        width: `${Math.round((item.totalUnit / maxTopUnit) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Notifikasi Barang Rusak */}
      {damagedReturns.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-5">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-600" />
              <h2 className="text-base font-semibold text-amber-950">
                Notifikasi Pengembalian Barang Rusak ({damagedReturns.length})
              </h2>
            </div>
            <Link
              href="/admin/alat"
              className="text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Kelola Inventaris →
            </Link>
          </div>
          <div className="space-y-2">
            {damagedReturns.slice(0, 5).map((item) => (
              <div
                key={item.idPengembalian}
                className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-200/70 bg-white px-3.5 py-2.5 text-sm"
              >
                <div>
                  <span className="font-semibold text-slate-900">
                    {item.namaAlat}
                  </span>{" "}
                  <span className="font-mono text-xs text-slate-400">
                    ({item.kodeAlat})
                  </span>{" "}
                  — dikembalikan oleh{" "}
                  <span className="font-medium">{item.namaPeminjam}</span> pada{" "}
                  {item.tglKembali}
                  {item.catatan ? ` · "${item.catatan}"` : ""}
                </div>
                <StatusBadge value={item.kondisiKembali} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Baris 4: Ringkasan Status Transaksi + 5 Log Aktivitas Terbaru */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200/80 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              Ringkasan Status Transaksi
            </h2>
            <Link
              href="/admin/peminjaman"
              className="text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Detail →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <p className="text-xs text-slate-500">Menunggu Verifikasi</p>
              <p className="mt-1 text-lg font-bold text-amber-600">
                {stats.pengajuanMenunggu}
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <p className="text-xs text-slate-500">Sedang Dipinjam</p>
              <p className="mt-1 text-lg font-bold text-blue-600">
                {stats.sedangDipinjam} unit
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <p className="text-xs text-slate-500">Selesai Dikembalikan</p>
              <p className="mt-1 flex items-center gap-1.5 text-lg font-bold text-emerald-600">
                <CheckCircle2 className="h-4 w-4" />
                {stats.totalDikembalikan}
              </p>
            </div>
            <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3">
              <p className="text-xs text-slate-500">Pengajuan Ditolak</p>
              <p className="mt-1 text-lg font-bold text-rose-600">
                {stats.totalDitolak}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-slate-900">
              5 Log Aktivitas Terbaru
            </h2>
            <Link
              href="/admin/log-aktivitas"
              className="text-xs font-semibold text-[#EA580C] hover:underline"
            >
              Lihat Semua →
            </Link>
          </div>
          {recentLogs.length === 0 ? (
            <p className="text-sm text-slate-500">Belum ada log aktivitas.</p>
          ) : (
            <div className="space-y-3">
              {recentLogs.map((log) => (
                <div
                  key={log.idLog}
                  className="border-b border-slate-100 pb-2.5 last:border-none last:pb-0"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900">
                      {log.aktivitas}
                    </span>
                    <span className="font-mono text-xs text-slate-400">
                      {log.waktu}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{log.keterangan}</p>
                  {log.namaUser && (
                    <p className="mt-0.5 text-[11px] text-slate-400">
                      Oleh: {log.namaUser} ({log.roleUser})
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
