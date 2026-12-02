"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Coins, PackageCheck, AlertCircle } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { TablePagination, paginate } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import type { PengembalianItem } from "@/services/pengembalian.service";

export function AdminPengembalianClient({
  initialData,
}: {
  initialData: PengembalianItem[];
}) {
  const router = useRouter();
  const [lunasiTarget, setLunasiTarget] = useState<PengembalianItem | null>(
    null,
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [rekapPage, setRekapPage] = useState(1);
  const [dataPage, setDataPage] = useState(1);

  const totalDenda = initialData.reduce((s, r) => s + r.denda, 0);
  const belumLunasTotal = initialData
    .filter((r) => r.statusDenda === "belum_lunas")
    .reduce((s, r) => s + r.denda, 0);

  const rekapMap = new Map<
    string,
    { nama: string; totalDenda: number; belumLunas: number }
  >();
  for (const item of initialData) {
    if (item.denda > 0) {
      const prev = rekapMap.get(item.emailPeminjam) ?? {
        nama: item.namaPeminjam,
        totalDenda: 0,
        belumLunas: 0,
      };
      prev.totalDenda += item.denda;
      if (item.statusDenda === "belum_lunas") {
        prev.belumLunas += item.denda;
      }
      rekapMap.set(item.emailPeminjam, prev);
    }
  }
  const rekapDenda = Array.from(rekapMap.values());

  async function handleLunasiConfirm() {
    if (!lunasiTarget) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/pengembalian/${lunasiTarget.idPengembalian}/lunasi`,
        { method: "POST" },
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Gagal melunasi denda.");
        return;
      }
      setLunasiTarget(null);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
          Transaksi & Denda
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Riwayat Pengembalian & Denda
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Daftar transaksi pengembalian, kondisi alat, dan status pelunasan denda.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <PackageCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Total Pengembalian
              </p>
              <p className="text-xl font-bold text-slate-900">
                {initialData.length}
              </p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Transaksi telah dikembalikan
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#F95715]">
              <Coins className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Total Denda</p>
              <p className="text-xl font-bold text-slate-900">
                Rp{totalDenda.toLocaleString("id-ID")}
              </p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Akumulasi seluruh denda
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <AlertCircle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Denda Belum Lunas
              </p>
              <p className="text-xl font-bold text-rose-600">
                Rp{belumLunasTotal.toLocaleString("id-ID")}
              </p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Menunggu pelunasan peminjam
          </p>
        </div>
      </div>

      {rekapDenda.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Rekap Denda per Peminjam
            </h2>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {rekapDenda.length}
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200/80 bg-slate-50/80 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-5 py-3">Peminjam</th>
                  <th className="px-4 py-3">Total Denda</th>
                  <th className="px-5 py-3">Belum Lunas</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginate(rekapDenda, rekapPage).items.map((r) => (
                  <tr
                    key={r.nama}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-5 py-3.5 font-medium text-slate-900">
                      {r.nama}
                    </td>
                    <td className="px-4 py-3.5">
                      Rp{r.totalDenda.toLocaleString("id-ID")}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-rose-600">
                      Rp{r.belumLunas.toLocaleString("id-ID")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePagination
            page={rekapPage}
            totalItems={rekapDenda.length}
            onPageChange={setRekapPage}
          />
          <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3 text-xs text-slate-500">
            Menampilkan {rekapDenda.length} peminjam dengan riwayat denda
          </div>
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Daftar Pengembalian
          </h2>
          <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            {initialData.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Peminjam</th>
                <th className="px-4 py-3">Alat</th>
                <th className="px-4 py-3">Tgl Kembali</th>
                <th className="px-4 py-3">Kondisi</th>
                <th className="px-4 py-3">Terlambat</th>
                <th className="px-4 py-3">Denda</th>
                <th className="px-4 py-3">Pelunasan</th>
                <th className="px-4 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {initialData.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Belum ada transaksi pengembalian.
                  </td>
                </tr>
              ) : (
                paginate(initialData, dataPage).items.map((row) => (
                  <tr
                    key={row.idPengembalian}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      #{row.idPengembalian}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {row.namaPeminjam}
                    </td>
                    <td className="px-4 py-3">
                      {row.namaAlat} ({row.jumlah}x)
                    </td>
                    <td className="px-4 py-3">{row.tglKembali}</td>
                    <td className="px-4 py-3">
                      <StatusBadge value={row.kondisiKembali} />
                    </td>
                    <td className="px-4 py-3">{row.hariTerlambat} hari</td>
                    <td className="px-4 py-3 font-medium">
                      Rp{row.denda.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={row.statusDenda} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {row.statusDenda === "belum_lunas" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setError(null);
                            setLunasiTarget(row);
                          }}
                        >
                          <CheckCircle2 className="mr-1 h-3.5 w-3.5 text-emerald-600" />
                          Tandai Lunas
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          page={dataPage}
          totalItems={initialData.length}
          onPageChange={setDataPage}
        />
        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Menampilkan {initialData.length} transaksi pengembalian
        </div>
      </div>

      {/* Modal Konfirmasi Pelunasan */}
      <Modal
        open={Boolean(lunasiTarget)}
        onClose={() => setLunasiTarget(null)}
        title="Konfirmasi Pelunasan Denda"
        description="Pastikan pembayaran denda sudah diterima."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}
          <p className="text-sm text-slate-600">
            Tandai lunas denda pengembalian{" "}
            <strong className="text-slate-900">
              #{lunasiTarget?.idPengembalian}
            </strong>{" "}
            atas nama{" "}
            <strong className="text-slate-900">
              {lunasiTarget?.namaPeminjam}
            </strong>{" "}
            sebesar{" "}
            <strong className="text-[#F95715]">
              Rp{lunasiTarget?.denda.toLocaleString("id-ID")}
            </strong>
            ?
          </p>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setLunasiTarget(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              disabled={loading}
              onClick={handleLunasiConfirm}
              className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
            >
              {loading ? "Memproses..." : "Ya, Tandai Lunas"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
