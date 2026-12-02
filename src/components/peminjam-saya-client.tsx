"use client";

import { useState } from "react";
import { Barcode, ClipboardList } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { StrukPeminjamanModal } from "@/components/struk-peminjaman-modal";
import { TablePagination, paginate } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import type { PeminjamanItem } from "@/services/peminjaman.service";

export function PeminjamSayaClient({
  data,
  borrowedUnitsMap,
  peminjamNama,
}: {
  data: PeminjamanItem[];
  borrowedUnitsMap: Record<number, string[]>;
  peminjamNama: string;
}) {
  const [strukTarget, setStrukTarget] = useState<PeminjamanItem | null>(null);
  const [page, setPage] = useState(1);

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
          Peminjaman Aktif
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Peminjaman Aktif & Status Pengajuan
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Daftar pengajuan milik Anda. Untuk peminjaman yang sedang berjalan,
          Anda dapat membuka <strong>Struk Digital</strong> sebagai bukti resmi.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Daftar Pengajuan Saya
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
                <th className="px-4 py-3">Tgl Pinjam</th>
                <th className="px-4 py-3">Rencana Kembali</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Catatan Petugas</th>
                <th className="px-5 py-3">Bukti</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <ClipboardList className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-800">
                        Tidak ada pengajuan aktif
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Pengajuan peminjaman yang sedang berjalan akan muncul di sini.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                paginate(data, page).items.map((row) => (
                  <tr
                    key={row.idPeminjaman}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                      #{row.idPeminjaman}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {row.namaAlat}
                    </td>
                    <td className="px-4 py-3.5">{row.jumlah}</td>
                    <td className="px-4 py-3.5">{row.tglPinjam}</td>
                    <td className="px-4 py-3.5">{row.tglKembaliRencana}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={row.status} />
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {row.catatan ?? "-"}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {row.status === "disetujui" ? (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setStrukTarget(row)}
                          className="border-[#F95715]/40 text-[#EA580C] hover:bg-[#FFF1EB]"
                        >
                          <Barcode className="mr-1.5 h-3.5 w-3.5" />
                          Bukti
                        </Button>
                      ) : (
                        <span className="text-xs text-slate-400">-</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          page={page}
          totalItems={data.length}
          onPageChange={setPage}
        />
        <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3 text-xs text-slate-500">
          Menampilkan {data.length} pengajuan
        </div>
      </div>

      {/* Modal Struk Digital Peminjaman (Sama dengan Output Petugas) */}
      <StrukPeminjamanModal
        data={
          strukTarget
            ? {
                idPeminjaman: strukTarget.idPeminjaman,
                namaPeminjam: peminjamNama,
                namaAlat: strukTarget.namaAlat,
                jumlah: strukTarget.jumlah,
                tglPinjam: strukTarget.tglPinjam,
                tglKembaliRencana: strukTarget.tglKembaliRencana,
                status: strukTarget.status,
                unitBarcodes: borrowedUnitsMap[strukTarget.idPeminjaman] ?? [],
              }
            : null
        }
        onClose={() => setStrukTarget(null)}
        allowPrint={false}
      />
    </div>
  );
}
