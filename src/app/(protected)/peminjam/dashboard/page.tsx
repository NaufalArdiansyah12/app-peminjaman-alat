import Link from "next/link";
import {
  AlertCircle,
  Boxes,
  CheckCircle2,
  ClipboardList,
  Clock,
  PlusCircle,
} from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { requireRole } from "@/lib/session";
import {
  getKuotaPinjamAktif,
  listPeminjamanByUser,
} from "@/services/peminjaman.service";

export default async function PeminjamDashboardPage() {
  const session = await requireRole(["peminjam"]);
  const [kuotaAktif, myLoans] = await Promise.all([
    getKuotaPinjamAktif(session.user.idUser),
    listPeminjamanByUser(session.user.idUser),
  ]);

  const sisaKuota = Math.max(0, 3 - kuotaAktif);
  const today = new Date().toISOString().slice(0, 10);
  const nearDue = myLoans.filter(
    (l) => l.status === "disetujui" && l.tglKembaliRencana <= today,
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
            Panel Peminjam
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Halo, {session.user.namaLengkap}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Pantau kuota peminjaman aktif dan status pengajuan Anda.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/peminjam/katalog"
            className="inline-flex h-9 items-center rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <Boxes className="mr-2 h-4 w-4" />
            Lihat Katalog
          </Link>
          <Link
            href="/peminjam/ajukan"
            className="inline-flex h-9 items-center rounded-lg bg-[#F95715] px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#e04b0e]"
          >
            <PlusCircle className="mr-2 h-4 w-4" />
            Ajukan Peminjaman
          </Link>
        </div>
      </div>

      {/* 3 KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#F95715]">
              <ClipboardList className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Kuota Peminjaman Aktif
              </p>
              <p className="text-xl font-bold text-slate-900">
                {kuotaAktif} / 3
              </p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Sisa kuota pengajuan: {sisaKuota} transaksi
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Sedang Dipinjam
              </p>
              <p className="text-xl font-bold text-slate-900">
                {myLoans.filter((l) => l.status === "disetujui").length}
              </p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Transaksi disetujui petugas
          </p>
        </div>

        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Clock className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Menunggu Persetujuan
              </p>
              <p className="text-xl font-bold text-slate-900">
                {myLoans.filter((l) => l.status === "menunggu").length}
              </p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Menunggu verifikasi petugas
          </p>
        </div>
      </div>

      {nearDue.length > 0 && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-5">
          <div className="mb-2 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-rose-600" />
            <h2 className="text-base font-semibold text-rose-900">
              Peringatan Jatuh Tempo Pengembalian
            </h2>
          </div>
          <div className="space-y-1.5 text-sm text-rose-800">
            {nearDue.map((item) => (
              <div key={item.idPeminjaman}>
                • <strong>{item.namaAlat}</strong> ({item.jumlah} unit) —
                rencana kembali <strong>{item.tglKembaliRencana}</strong>.
                Segera kembalikan ke petugas untuk menghindari denda keterlambatan.
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Table Card: Pengajuan Terbaru */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Pengajuan Terbaru
            </h2>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {myLoans.slice(0, 5).length}
            </span>
          </div>
          <Link
            href="/peminjam/peminjaman-saya"
            className="text-xs font-semibold text-[#EA580C] hover:underline"
          >
            Lihat Semua →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Alat</th>
                <th className="px-4 py-3">Jumlah</th>
                <th className="px-4 py-3">Periode Pinjam</th>
                <th className="px-5 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myLoans.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Anda belum memiliki riwayat pengajuan peminjaman.
                  </td>
                </tr>
              ) : (
                myLoans.slice(0, 5).map((item) => (
                  <tr
                    key={item.idPeminjaman}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                      #{item.idPeminjaman}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {item.namaAlat}
                    </td>
                    <td className="px-4 py-3.5">{item.jumlah} unit</td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {item.tglPinjam} s.d. {item.tglKembaliRencana}
                    </td>
                    <td className="px-5 py-3.5 text-center">
                      <StatusBadge value={item.status} />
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
