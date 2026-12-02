"use client";

import { useState } from "react";
import { ExportButtons } from "@/components/export-buttons";
import { StatusBadge } from "@/components/status-badge";
import { TablePagination, paginate } from "@/components/table-pagination";
import type { InventarisAlatItem } from "@/services/alat.service";
import type { LaporanPeminjamanItem } from "@/services/laporan.service";

export function LaporanClient({
  laporan,
  inventaris,
  showInventaris = true,
}: {
  laporan: LaporanPeminjamanItem[];
  inventaris?: InventarisAlatItem[];
  showInventaris?: boolean;
}) {
  const [laporanPage, setLaporanPage] = useState(1);
  const [inventarisPage, setInventarisPage] = useState(1);
  const laporanColumns = [
    { header: "ID", accessor: (r: LaporanPeminjamanItem) => `#${r.idPeminjaman}` },
    { header: "Peminjam", accessor: (r: LaporanPeminjamanItem) => r.peminjam },
    { header: "Nama Alat", accessor: (r: LaporanPeminjamanItem) => r.namaAlat },
    { header: "Kategori", accessor: (r: LaporanPeminjamanItem) => r.namaKategori },
    { header: "Jumlah", accessor: (r: LaporanPeminjamanItem) => r.jumlah },
    { header: "Tgl Pinjam", accessor: (r: LaporanPeminjamanItem) => r.tglPinjam },
    {
      header: "Rencana Kembali",
      accessor: (r: LaporanPeminjamanItem) => r.tglKembaliRencana,
    },
    {
      header: "Tgl Kembali",
      accessor: (r: LaporanPeminjamanItem) => r.tglKembali ?? "-",
    },
    {
      header: "Denda (Rp)",
      accessor: (r: LaporanPeminjamanItem) => r.denda,
    },
    { header: "Status", accessor: (r: LaporanPeminjamanItem) => r.status },
  ];

  const inventarisColumns = [
    { header: "Kode", accessor: (r: InventarisAlatItem) => r.kodeAlat },
    { header: "Barcode", accessor: (r: InventarisAlatItem) => r.barcode ?? "-" },
    { header: "Nama Alat", accessor: (r: InventarisAlatItem) => r.namaAlat },
    { header: "Kategori", accessor: (r: InventarisAlatItem) => r.namaKategori },
    { header: "Kondisi", accessor: (r: InventarisAlatItem) => r.kondisi },
    { header: "Tersedia", accessor: (r: InventarisAlatItem) => r.stokTersedia },
    { header: "Dipinjam", accessor: (r: InventarisAlatItem) => r.sedangDipinjam },
    { header: "Total Aset", accessor: (r: InventarisAlatItem) => r.totalAset },
  ];

  return (
    <div className="space-y-6">
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Laporan Transaksi Peminjaman & Pengembalian
            </h2>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {laporan.length}
            </span>
          </div>
          <ExportButtons
            title="Laporan Peminjaman & Pengembalian Alat Lab RPL"
            filename="laporan-peminjaman-rpl"
            columns={laporanColumns}
            data={laporan}
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Peminjam</th>
                <th className="px-4 py-3">Alat</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Jml</th>
                <th className="px-4 py-3">Tgl Pinjam</th>
                <th className="px-4 py-3">Tgl Kembali</th>
                <th className="px-4 py-3">Denda</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {laporan.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Tidak ada data laporan pada periode ini.
                  </td>
                </tr>
              ) : (
                paginate(laporan, laporanPage).items.map((r) => (
                  <tr
                    key={r.idPeminjaman}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-500">
                      #{r.idPeminjaman}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {r.peminjam}
                    </td>
                    <td className="px-4 py-3">{r.namaAlat}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {r.namaKategori}
                    </td>
                    <td className="px-4 py-3">{r.jumlah}</td>
                    <td className="px-4 py-3">{r.tglPinjam}</td>
                    <td className="px-4 py-3">{r.tglKembali ?? "-"}</td>
                    <td className="px-4 py-3">
                      Rp{r.denda.toLocaleString("id-ID")}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={r.status} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination
          page={laporanPage}
          totalItems={laporan.length}
          onPageChange={setLaporanPage}
        />
        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Menampilkan {laporan.length} transaksi laporan
        </div>
      </div>

      {showInventaris && inventaris && (
        <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-semibold text-slate-900">
                Laporan Aset & Inventaris Alat
              </h2>
              <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
                {inventaris.length}
              </span>
            </div>
            <ExportButtons
              title="Laporan Inventaris Aset Lab RPL"
              filename="laporan-inventaris-rpl"
              columns={inventarisColumns}
              data={inventaris}
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200/80 bg-slate-50/80 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
                <tr>
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">Nama Alat</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Kondisi</th>
                  <th className="px-4 py-3">Tersedia</th>
                  <th className="px-4 py-3">Dipinjam</th>
                  <th className="px-4 py-3">Total Aset</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginate(inventaris, inventarisPage).items.map((item) => (
                  <tr
                    key={item.idAlat}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3 font-mono text-xs text-slate-600">
                      {item.kodeAlat}
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {item.namaAlat}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {item.namaKategori}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={item.kondisi} />
                    </td>
                    <td className="px-4 py-3">{item.stokTersedia}</td>
                    <td className="px-4 py-3">{item.sedangDipinjam}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {item.totalAset}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <TablePagination
            page={inventarisPage}
            totalItems={inventaris.length}
            onPageChange={setInventarisPage}
          />
          <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
            Menampilkan {inventaris.length} jenis alat inventaris
          </div>
        </div>
      )}
    </div>
  );
}
