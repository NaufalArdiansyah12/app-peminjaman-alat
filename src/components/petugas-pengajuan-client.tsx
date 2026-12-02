"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Barcode,
  Calendar,
  Check,
  CheckSquare,
  Package,
  Printer,
  Search,
  Trash2,
  User,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PeminjamanItem } from "@/services/peminjaman.service";

interface AvailableUnit {
  idUnit: number;
  unitKe: number;
  kodeBarcodeUnit: string;
  statusUnit?: "tersedia" | "dipinjam";
}

interface StrukPeminjaman {
  idPeminjaman: number;
  namaPeminjam: string;
  emailPeminjam: string;
  noTelpPeminjam: string | null;
  namaAlat: string;
  kodeAlat: string;
  namaKategori: string;
  jumlah: number;
  unitBarcodes: string[];
  tglPinjam: string;
  tglKembaliRencana: string;
  durasiHari: number;
  namaPetugas: string;
  dicetakPada: string;
}

const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function formatTanggalIndo(tanggal: string): string {
  const [tahun, bulan, hari] = tanggal.split("-").map(Number);
  if (!tahun || !bulan || !hari || !NAMA_BULAN[bulan - 1]) return tanggal;
  return `${hari} ${NAMA_BULAN[bulan - 1]} ${tahun}`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildStrukHtml(struk: StrukPeminjaman): string {
  const barisUnit = struk.unitBarcodes
    .map(
      (kode, idx) =>
        `<div class="row"><span>Unit ${idx + 1}</span><span class="mono">${escapeHtml(kode)}</span></div>`,
    )
    .join("");

  const kontak = [
    struk.emailPeminjam,
    struk.noTelpPeminjam ? `Telp: ${struk.noTelpPeminjam}` : null,
  ]
    .filter(Boolean)
    .map((v) => `<div class="muted">${escapeHtml(v as string)}</div>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Struk Peminjaman #${struk.idPeminjaman}</title>
  <style>
    @page { size: 80mm auto; margin: 4mm; }
    * { box-sizing: border-box; }
    body {
      width: 72mm;
      margin: 0 auto;
      color: #111827;
      font-family: "Courier New", Courier, monospace;
      font-size: 10px;
      line-height: 1.5;
    }
    .center { text-align: center; }
    .brand { margin: 0; font-size: 12px; font-weight: 700; letter-spacing: 0.04em; }
    .sub { margin: 1px 0 0; font-size: 9px; color: #4b5563; }
    .title {
      margin: 8px 0;
      border-top: 1px dashed #9ca3af;
      border-bottom: 1px dashed #9ca3af;
      padding: 4px 0;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.08em;
    }
    .section { margin: 7px 0; }
    .row { display: flex; justify-content: space-between; gap: 8px; }
    .label { color: #4b5563; }
    .value { font-weight: 600; text-align: right; }
    .muted { font-size: 9px; color: #6b7280; }
    .mono { font-family: "Courier New", Courier, monospace; }
    .hr { margin: 7px 0; border-top: 1px dashed #9ca3af; }
    .total { font-size: 11px; font-weight: 700; }
    .note { margin-top: 3px; font-size: 9px; color: #6b7280; }
    .footer { margin-top: 8px; border-top: 1px dashed #9ca3af; padding-top: 6px; text-align: center; font-size: 9px; color: #374151; }
  </style>
</head>
<body>
  <div class="center">
    <p class="brand">PEMINJAMAN ALAT STERIDA</p>
    <p class="sub">SMK PGRI 2 Ponorogo</p>
    <p class="title">STRUK PEMINJAMAN</p>
  </div>

  <div class="section">
    <div class="row"><span class="label">No. Transaksi</span><span class="value">#${struk.idPeminjaman}</span></div>
    <div class="row"><span class="label">Tanggal Proses</span><span class="value">${escapeHtml(struk.dicetakPada)}</span></div>
    <div class="row"><span class="label">Petugas</span><span class="value">${escapeHtml(struk.namaPetugas)}</span></div>
  </div>

  <div class="hr"></div>

  <div class="section">
    <div class="row"><span class="label">Peminjam</span><span class="value">${escapeHtml(struk.namaPeminjam)}</span></div>
    ${kontak}
  </div>

  <div class="hr"></div>

  <div class="section">
    <div class="row"><span class="label">Alat</span><span class="value">${escapeHtml(struk.namaAlat)}</span></div>
    <div class="row"><span class="label">Kode / Kategori</span><span class="value">${escapeHtml(struk.kodeAlat)} · ${escapeHtml(struk.namaKategori)}</span></div>
    <div class="row total"><span>Jumlah</span><span>${struk.jumlah} unit</span></div>
  </div>

  <div class="hr"></div>

  <div class="section">
    <div class="label">Barcode Unit:</div>
    ${barisUnit}
  </div>

  <div class="hr"></div>

  <div class="section">
    <div class="row"><span class="label">Tanggal Pinjam</span><span class="value">${escapeHtml(formatTanggalIndo(struk.tglPinjam))}</span></div>
    <div class="row"><span class="label">Kembali Sebelum</span><span class="value">${escapeHtml(formatTanggalIndo(struk.tglKembaliRencana))}</span></div>
    <div class="row"><span class="label">Durasi</span><span class="value">${struk.durasiHari} hari</span></div>
    <div class="note">Denda keterlambatan Rp2.000 / unit / hari.</div>
  </div>

  <div class="footer">
    <div>Barang wajib dikembalikan sesuai tanggal di atas.</div>
    <div>Terima kasih telah meminjam di Sterida.</div>
  </div>
</body>
</html>`;
}

function hitungDurasiHari(tglPinjam: string, tglKembali: string): number {
  const start = new Date(`${tglPinjam}T00:00:00Z`).getTime();
  const end = new Date(`${tglKembali}T00:00:00Z`).getTime();
  const diff = Math.floor((end - start) / (1000 * 60 * 60 * 24));
  return Math.max(1, diff + 1);
}

export function PetugasPengajuanClient({
  initialData,
  petugasNama,
}: {
  initialData: PeminjamanItem[];
  petugasNama: string;
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [processTarget, setProcessTarget] = useState<PeminjamanItem | null>(
    null,
  );
  const [availableUnits, setAvailableUnits] = useState<AvailableUnit[]>([]);
  const [scanInput, setScanInput] = useState("");
  const [scannedBarcodes, setScannedBarcodes] = useState<string[]>([]);
  const [rejectTarget, setRejectTarget] = useState<PeminjamanItem | null>(null);
  const [strukTarget, setStrukTarget] = useState<StrukPeminjaman | null>(null);
  const [catatan, setCatatan] = useState("");
  const [loadingId, setLoadingId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function openProcessModal(item: PeminjamanItem) {
    setError(null);
    setModalError(null);
    setMessage(null);
    setProcessTarget(item);
    setScanInput("");
    setScannedBarcodes([]);
    setAvailableUnits([]);

    const res = await fetch(`/api/alat/${item.idAlat}/barcodes`);
    if (res.ok) {
      const data = await res.json();
      setAvailableUnits(data.unitBarcodes ?? []);
    }
  }

  function addBarcode(code: string) {
    if (!processTarget) return;
    const clean = code.trim();
    if (!clean) return;
    setModalError(null);

    if (scannedBarcodes.includes(clean)) {
      setModalError(`Barcode "${clean}" sudah di-scan.`);
      return;
    }
    if (scannedBarcodes.length >= processTarget.jumlah) {
      setModalError(
        `Sudah mencapai batas ${processTarget.jumlah} unit yang dipinjam.`,
      );
      return;
    }

    if (availableUnits.length > 0) {
      const found = availableUnits.find((u) => u.kodeBarcodeUnit === clean);
      if (!found) {
        setModalError(
          `Barcode "${clean}" tidak terdaftar untuk alat ${processTarget.namaAlat}.`,
        );
        return;
      }
      if (found.statusUnit === "dipinjam") {
        setModalError(`Unit "${clean}" saat ini sedang dipinjam.`);
        return;
      }
    }

    setScannedBarcodes((prev) => [...prev, clean]);
    setScanInput("");
  }

  async function handleProcessSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!processTarget) return;
    setModalError(null);
    setLoadingId(processTarget.idPeminjaman);
    try {
      const res = await fetch(
        `/api/peminjaman/${processTarget.idPeminjaman}/setujui`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ unitBarcodes: scannedBarcodes }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        setModalError(data?.error?.message ?? "Gagal memproses peminjaman.");
        return;
      }
      const struk: StrukPeminjaman = {
        idPeminjaman: processTarget.idPeminjaman,
        namaPeminjam: processTarget.namaPeminjam,
        emailPeminjam: processTarget.emailPeminjam,
        noTelpPeminjam: processTarget.noTelpPeminjam,
        namaAlat: processTarget.namaAlat,
        kodeAlat: processTarget.kodeAlat,
        namaKategori: processTarget.namaKategori,
        jumlah: processTarget.jumlah,
        unitBarcodes: [...scannedBarcodes],
        tglPinjam: processTarget.tglPinjam,
        tglKembaliRencana: processTarget.tglKembaliRencana,
        durasiHari: hitungDurasiHari(
          processTarget.tglPinjam,
          processTarget.tglKembaliRencana,
        ),
        namaPetugas: petugasNama,
        dicetakPada: new Date().toLocaleString("id-ID", {
          dateStyle: "medium",
          timeStyle: "short",
        }),
      };
      setMessage(data.pesan);
      setStrukTarget(struk);
      setProcessTarget(null);
      setScannedBarcodes([]);
      setScanInput("");
      router.refresh();
    } finally {
      setLoadingId(null);
    }
  }

  function handlePrintStruk() {
    if (!strukTarget) return;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.right = "0";
    iframe.style.bottom = "0";
    iframe.style.width = "0";
    iframe.style.height = "0";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }

    doc.open();
    doc.write(buildStrukHtml(strukTarget));
    doc.close();

    iframe.onload = () => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1000);
    };
  }

  async function handleReject(e: React.FormEvent) {
    e.preventDefault();
    if (!rejectTarget) return;
    setError(null);
    setMessage(null);
    setLoadingId(rejectTarget.idPeminjaman);
    try {
      const res = await fetch(
        `/api/peminjaman/${rejectTarget.idPeminjaman}/tolak`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ catatan }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Gagal menolak pengajuan.");
        return;
      }
      setMessage(data.message);
      setRejectTarget(null);
      setCatatan("");
      router.refresh();
    } finally {
      setLoadingId(null);
    }
  }

  const q = search.trim().toLowerCase();
  const filtered = initialData.filter(
    (item) =>
      !q ||
      item.namaPeminjam.toLowerCase().includes(q) ||
      item.namaAlat.toLowerCase().includes(q) ||
      item.kodeAlat.toLowerCase().includes(q),
  );

  const readyUnits = availableUnits.filter(
    (u) =>
      u.statusUnit !== "dipinjam" &&
      !scannedBarcodes.includes(u.kodeBarcodeUnit),
  );

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
          Verifikasi Peminjaman
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Antrean Pengajuan Peminjaman
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Proses pengajuan dengan scan barcode labeling unit barang sebelum disetujui.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Pengajuan Menunggu Verifikasi
            </h2>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {filtered.length}
            </span>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
            <Input
              className="bg-white pr-9 pl-9"
              placeholder="Cari peminjam atau alat..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute top-2.5 right-2 rounded-md p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Peminjam</th>
                <th className="px-4 py-3">Alat</th>
                <th className="px-4 py-3">Jumlah</th>
                <th className="px-4 py-3">Stok Saat Ini</th>
                <th className="px-4 py-3">Tgl Pinjam</th>
                <th className="px-4 py-3">Rencana Kembali</th>
                <th className="px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <div className="flex flex-col items-center justify-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <CheckSquare className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-800">
                        Tidak ada pengajuan menunggu
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Semua pengajuan peminjaman sudah diverifikasi.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filtered.map((item) => (
                  <tr
                    key={item.idPeminjaman}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3.5 font-mono text-xs text-slate-500">
                      #{item.idPeminjaman}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {item.namaPeminjam}
                    </td>
                    <td className="px-4 py-3.5">
                      {item.namaAlat}{" "}
                      <span className="font-mono text-xs text-slate-400">
                        ({item.kodeAlat})
                      </span>
                    </td>
                    <td className="px-4 py-3.5 font-semibold">{item.jumlah}</td>
                    <td className="px-4 py-3.5">{item.stokTersedia}</td>
                    <td className="px-4 py-3.5">{item.tglPinjam}</td>
                    <td className="px-4 py-3.5">{item.tglKembaliRencana}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="sm"
                          className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
                          disabled={loadingId === item.idPeminjaman}
                          onClick={() => openProcessModal(item)}
                        >
                          <Barcode className="mr-1.5 h-3.5 w-3.5" />
                          Proses Peminjaman
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          onClick={() => {
                            setRejectTarget(item);
                            setCatatan("");
                          }}
                        >
                          <X className="mr-1 h-3.5 w-3.5" />
                          Tolak
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3 text-xs text-slate-500">
          Menampilkan {filtered.length} pengajuan menunggu
        </div>
      </div>

      {/* Modal Proses Peminjaman + Scan Barcode Labeling */}
      <Modal
        open={Boolean(processTarget)}
        onClose={() => setProcessTarget(null)}
        title={`Proses Peminjaman #${processTarget?.idPeminjaman ?? ""}`}
        description="Periksa detail peminjaman dan scan barcode label unit sebelum menyetujui."
        maxWidth="max-w-xl"
      >
        {processTarget && (
          <form onSubmit={handleProcessSubmit} className="space-y-4">
            {modalError && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
                {modalError}
              </div>
            )}

            {/* Info Peminjaman */}
            <div className="grid gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 text-sm sm:grid-cols-2">
              <div className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-[#F95715]" />
                <div>
                  <p className="text-xs text-slate-500">Peminjam</p>
                  <p className="font-semibold text-slate-900">
                    {processTarget.namaPeminjam}
                  </p>
                  <p className="text-xs text-slate-500">
                    {processTarget.emailPeminjam}
                  </p>
                  {processTarget.noTelpPeminjam && (
                    <p className="text-xs text-slate-500">
                      Telp: {processTarget.noTelpPeminjam}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <Package className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                <div>
                  <p className="text-xs text-slate-500">Alat yang Dipinjam</p>
                  <p className="font-semibold text-slate-900">
                    {processTarget.namaAlat}
                  </p>
                  <p className="text-xs text-slate-500">
                    Jumlah: <strong>{processTarget.jumlah} unit</strong> (Stok:{" "}
                    {processTarget.stokTersedia})
                  </p>
                </div>
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-4 border-t border-slate-200/70 pt-3 text-xs">
                <span className="inline-flex items-center gap-1.5 text-slate-600">
                  <Calendar className="h-3.5 w-3.5 text-slate-400" />
                  Pinjam: <strong>{processTarget.tglPinjam}</strong>
                </span>
                <span className="text-slate-600">
                  Kembali Rencana:{" "}
                  <strong>{processTarget.tglKembaliRencana}</strong>
                </span>
                <span className="rounded-full bg-[#FFF1EB] px-2.5 py-0.5 font-semibold text-[#EA580C]">
                  Durasi:{" "}
                  {hitungDurasiHari(
                    processTarget.tglPinjam,
                    processTarget.tglKembaliRencana,
                  )}{" "}
                  hari
                </span>
              </div>
            </div>

            {/* Input Scan Barcode Labeling */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>
                  Scan Barcode Labeling Unit ({scannedBarcodes.length} /{" "}
                  {processTarget.jumlah})
                </Label>
                <span className="text-[11px] text-slate-400">
                  Tekan Enter setelah scan
                </span>
              </div>
              <div className="flex gap-2">
                <Input
                  autoFocus
                  value={scanInput}
                  onChange={(e) => setScanInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addBarcode(scanInput);
                    }
                  }}
                  placeholder="Scan / ketik barcode label unit, misal 1234567 001"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => addBarcode(scanInput)}
                >
                  Tambah
                </Button>
              </div>

              {/* Daftar unit tersedia untuk klik cepat */}
              {readyUnits.length > 0 &&
                scannedBarcodes.length < processTarget.jumlah && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {readyUnits.slice(0, 6).map((u) => (
                      <button
                        key={u.idUnit}
                        type="button"
                        onClick={() => addBarcode(u.kodeBarcodeUnit)}
                        className="rounded-md border border-slate-200 bg-white px-2 py-1 font-mono text-[11px] text-slate-600 transition-colors hover:border-[#F95715] hover:bg-[#FFF1EB] hover:text-[#EA580C]"
                      >
                        + {u.kodeBarcodeUnit}
                      </button>
                    ))}
                  </div>
                )}
            </div>

            {/* Daftar Barcode yang Sudah Di-scan */}
            {scannedBarcodes.length > 0 && (
              <div className="space-y-1.5">
                {scannedBarcodes.map((code, idx) => (
                  <div
                    key={code}
                    className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/60 px-3 py-2 text-xs"
                  >
                    <span className="font-mono font-semibold text-emerald-900">
                      Unit {idx + 1}: {code}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setScannedBarcodes((prev) =>
                          prev.filter((c) => c !== code),
                        )
                      }
                      className="text-slate-400 hover:text-rose-600"
                      aria-label="Hapus barcode"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setProcessTarget(null)}
              >
                Batal
              </Button>
              <Button
                type="submit"
                disabled={
                  scannedBarcodes.length !== processTarget.jumlah ||
                  loadingId === processTarget.idPeminjaman
                }
                className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
              >
                <Check className="mr-1.5 h-4 w-4" />
                {loadingId === processTarget.idPeminjaman
                  ? "Memproses..."
                  : "Setujui & Serahkan"}
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Modal Tolak Pengajuan */}
      <Modal
        open={Boolean(rejectTarget)}
        onClose={() => setRejectTarget(null)}
        title={`Tolak Pengajuan #${rejectTarget?.idPeminjaman ?? ""}`}
        description={`Peminjam: ${rejectTarget?.namaPeminjam ?? ""} — ${rejectTarget?.namaAlat ?? ""}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleReject} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Alasan Penolakan (Wajib Diisi)</Label>
            <Input
              required
              minLength={3}
              maxLength={255}
              placeholder="Contoh: Alat sedang dalam perbaikan / stok habis"
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setRejectTarget(null)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="destructive"
              disabled={loadingId === rejectTarget?.idPeminjaman}
            >
              Konfirmasi Tolak
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
