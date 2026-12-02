"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import JsBarcode from "jsbarcode";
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
import { BarcodeSvg } from "@/components/barcode-svg";
import { TablePagination, paginate } from "@/components/table-pagination";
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

function buildBarcodeSvg(value: string): string {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  try {
    JsBarcode(svg, value.trim(), {
      format: "CODE128",
      lineColor: "#111827",
      background: "#ffffff",
      width: 1,
      height: 30,
      displayValue: true,
      fontSize: 9,
      margin: 2,
    });
    return svg.outerHTML;
  } catch {
    return "";
  }
}

function buildStrukHtml(struk: StrukPeminjaman, barcodeSvgs: string[]): string {
  const barisUnit = struk.unitBarcodes
    .map(
      (kode, idx) => `<div class="barcode-item">
        <div class="unit">Unit ${idx + 1}</div>
        ${
          barcodeSvgs[idx] ??
          `<div class="mono" style="text-align:center">${escapeHtml(kode)}</div>`
        }
      </div>`,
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
  <style id="page-size">@page { size: 80mm 200mm; margin: 0; }</style>
  <style>
    * { box-sizing: border-box; }
    html, body { margin: 0; padding: 0; background: #ffffff; }
    body {
      width: 80mm;
      color: #111827;
      font-family: "Courier New", Courier, monospace;
      font-size: 10px;
      line-height: 1.5;
    }
    .struk { padding: 5mm 7mm 8mm; }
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
    .barcode-item {
      margin: 5px 0 7px;
      page-break-inside: avoid;
      break-inside: avoid;
      text-align: center;
    }
    .barcode-item .unit { margin-bottom: 1px; font-size: 9px; color: #6b7280; }
    .barcode-item svg { display: block; max-width: 100%; height: auto; margin: 0 auto; }
    .hr { margin: 7px 0; border-top: 1px dashed #9ca3af; }
    .total { font-size: 11px; font-weight: 700; }
    .note { margin-top: 3px; font-size: 9px; color: #6b7280; }
    .footer { margin-top: 8px; border-top: 1px dashed #9ca3af; padding-top: 6px; text-align: center; font-size: 9px; color: #374151; }
  </style>
</head>
<body>
  <div class="struk" id="struk">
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
  const [page, setPage] = useState(1);
  const [processTarget, setProcessTarget] = useState<PeminjamanItem | null>(
    null,
  );
  const [availableUnits, setAvailableUnits] = useState<AvailableUnit[]>([]);
  const [scanInput, setScanInput] = useState("");
  const [scannedBarcodes, setScannedBarcodes] = useState<string[]>([]);
  const [strukData, setStrukData] = useState<{
    item: PeminjamanItem;
    barcodes: string[];
  } | null>(null);
  const strukRef = useRef<HTMLDivElement>(null);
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

    const barcodeSvgs = strukTarget.unitBarcodes.map(buildBarcodeSvg);

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.left = "-10000px";
    iframe.style.top = "0";
    iframe.style.width = "80mm";
    iframe.style.height = "600px";
    iframe.style.border = "0";
    document.body.appendChild(iframe);

    const doc = iframe.contentWindow?.document;
    if (!doc) {
      document.body.removeChild(iframe);
      return;
    }

    doc.open();
    doc.write(buildStrukHtml(strukTarget, barcodeSvgs));
    doc.close();

    // Hitung tinggi struk supaya kertas tidak menyisakan halaman kosong.
    const strukEl = doc.getElementById("struk");
    const tinggiPx = strukEl?.getBoundingClientRect().height ?? 0;
    const tinggiMm = tinggiPx > 0 ? Math.ceil((tinggiPx * 25.4) / 96) + 2 : 120;
    const pageStyle = doc.getElementById("page-size");
    if (pageStyle) {
      pageStyle.textContent = `@page { size: 80mm ${tinggiMm}mm; margin: 0; }`;
    }

    requestAnimationFrame(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1000);
    });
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
          Proses pengajuan dengan scan barcode labeling unit barang sebelum
          disetujui.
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
                paginate(filtered, page).items.map((item) => (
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
        <TablePagination
          page={page}
          totalItems={filtered.length}
          onPageChange={setPage}
        />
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

      {/* Modal Cetak Struk Peminjaman */}
      <Modal
        open={Boolean(strukTarget)}
        onClose={() => setStrukTarget(null)}
        title={`Struk Peminjaman #${strukTarget?.idPeminjaman ?? ""}`}
        description="Peminjaman berhasil diproses. Periksa struk lalu cetak untuk diserahkan ke peminjam."
        maxWidth="max-w-md"
      >
        {strukTarget && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              Barang sudah diserahkan dan status peminjaman berubah menjadi{" "}
              <strong>Dipinjam</strong>.
            </div>

            {/* Pratinjau struk */}
            <div className="max-h-[46vh] overflow-y-auto rounded-lg bg-slate-100 p-3">
              <div className="mx-auto w-full max-w-[300px] rounded-md bg-white p-4 font-mono text-[11px] leading-relaxed text-slate-800 shadow-sm">
                <div className="text-center">
                  <p className="text-xs font-bold tracking-wide">
                    PEMINJAMAN ALAT STERIDA
                  </p>
                  <p className="text-[10px] text-slate-500">
                    SMK PGRI 2 Ponorogo
                  </p>
                  <p className="my-2 border-y border-dashed border-slate-300 py-1 text-[10px] font-semibold tracking-widest">
                    STRUK PEMINJAMAN
                  </p>
                </div>

                <div className="space-y-0.5">
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">No. Transaksi</span>
                    <span className="font-semibold">
                      #{strukTarget.idPeminjaman}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Tanggal Proses</span>
                    <span className="text-right font-semibold">
                      {strukTarget.dicetakPada}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Petugas</span>
                    <span className="text-right font-semibold">
                      {strukTarget.namaPetugas}
                    </span>
                  </div>
                </div>

                <div className="my-2 border-t border-dashed border-slate-300" />

                <div className="space-y-0.5">
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Peminjam</span>
                    <span className="text-right font-semibold">
                      {strukTarget.namaPeminjam}
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    {strukTarget.emailPeminjam}
                  </p>
                  {strukTarget.noTelpPeminjam && (
                    <p className="text-[10px] text-slate-500">
                      Telp: {strukTarget.noTelpPeminjam}
                    </p>
                  )}
                </div>

                <div className="my-2 border-t border-dashed border-slate-300" />

                <div className="space-y-0.5">
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Alat</span>
                    <span className="text-right font-semibold">
                      {strukTarget.namaAlat}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Kode / Kategori</span>
                    <span className="text-right font-semibold">
                      {strukTarget.kodeAlat} · {strukTarget.namaKategori}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 text-xs font-bold">
                    <span>Jumlah</span>
                    <span>{strukTarget.jumlah} unit</span>
                  </div>
                </div>

                <div className="my-2 border-t border-dashed border-slate-300" />

                <div>
                  <p className="text-slate-500">Barcode Unit:</p>
                  <div className="mt-1 space-y-2">
                    {strukTarget.unitBarcodes.map((kode, idx) => (
                      <div
                        key={kode}
                        className="rounded border border-dashed border-slate-300 px-2 py-1.5 text-center"
                      >
                        <p className="mb-0.5 text-[9px] text-slate-500">
                          Unit {idx + 1}
                        </p>
                        <BarcodeSvg
                          value={kode}
                          height={30}
                          width={1}
                          fontSize={9}
                          className="mx-auto max-w-full"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="my-2 border-t border-dashed border-slate-300" />

                <div className="space-y-0.5">
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Tanggal Pinjam</span>
                    <span className="text-right font-semibold">
                      {formatTanggalIndo(strukTarget.tglPinjam)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Kembali Sebelum</span>
                    <span className="text-right font-semibold">
                      {formatTanggalIndo(strukTarget.tglKembaliRencana)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3">
                    <span className="text-slate-500">Durasi</span>
                    <span className="font-semibold">
                      {strukTarget.durasiHari} hari
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Denda keterlambatan Rp2.000 / unit / hari.
                  </p>
                </div>

                <div className="mt-2 border-t border-dashed border-slate-300 pt-2 text-center text-[10px] text-slate-500">
                  <p>Barang wajib dikembalikan sesuai tanggal di atas.</p>
                  <p>Terima kasih telah meminjam di Sterida.</p>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] leading-relaxed text-amber-800">
              <strong>Auto cut:</strong> aktifkan opsi{" "}
              <strong>Cut after printing</strong> pada{" "}
              <strong>Printer Properties → Preferences</strong> driver Epson
              agar kertas otomatis terpotong setelah struk selesai dicetak.
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStrukTarget(null)}
              >
                Selesai
              </Button>
              <Button
                type="button"
                onClick={handlePrintStruk}
                className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
              >
                <Printer className="mr-1.5 h-4 w-4" />
                Cetak Struk
              </Button>
            </div>
          </div>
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

      {/* Modal Cetak Struk Peminjaman */}
      <Modal
        open={Boolean(strukData)}
        onClose={() => setStrukData(null)}
        title={`Struk Peminjaman #${strukData?.item.idPeminjaman ?? ""}`}
        description="Cetak struk ini sebagai bukti peminjaman dan gunakan barcodenya saat pengembalian."
        maxWidth="max-w-md"
      >
        {strukData && (
          <div className="space-y-4">
            <div
              ref={strukRef}
              className="box rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="center text-center">
                <p className="title text-sm font-bold text-slate-900">
                  STRUK PEMINJAMAN ALAT STERIDA
                </p>
                <p className="sub text-[11px] text-slate-500">
                  SMK PGRI 2 Ponorogo · Transaksi #{strukData.item.idPeminjaman}
                </p>
                <div className="my-2 flex justify-center rounded-lg border border-slate-200 bg-white p-2">
                  <BarcodeSvg
                    value={`PINJAM-${strukData.item.idPeminjaman}`}
                    height={38}
                    width={1.5}
                    fontSize={11}
                  />
                </div>
              </div>

              <div className="mt-3 space-y-1.5 text-xs">
                <div className="row flex justify-between border-b border-dashed border-slate-200 py-1">
                  <span className="text-slate-500">Peminjam</span>
                  <span className="font-semibold text-slate-900">
                    {strukData.item.namaPeminjam}
                  </span>
                </div>
                <div className="row flex justify-between border-b border-dashed border-slate-200 py-1">
                  <span className="text-slate-500">Alat</span>
                  <span className="font-semibold text-slate-900">
                    {strukData.item.namaAlat} ({strukData.item.jumlah} unit)
                  </span>
                </div>
                <div className="row flex justify-between border-b border-dashed border-slate-200 py-1">
                  <span className="text-slate-500">Tgl Pinjam</span>
                  <span>{strukData.item.tglPinjam}</span>
                </div>
                <div className="row flex justify-between border-b border-dashed border-slate-200 py-1">
                  <span className="text-slate-500">Rencana Kembali</span>
                  <span>{strukData.item.tglKembaliRencana}</span>
                </div>
              </div>

              <div className="units mt-3">
                <p className="text-[11px] font-semibold text-slate-600">
                  Barcode Unit Dipinjam:
                </p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {strukData.barcodes.map((b) => (
                    <span
                      key={b}
                      className="unit-pill rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-800"
                    >
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setStrukData(null)}
              >
                Tutup
              </Button>
              <Button
                type="button"
                onClick={handlePrintStruk}
                className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
              >
                <Printer className="mr-1.5 h-4 w-4" />
                Cetak Struk
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
