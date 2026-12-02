"use client";

import { Printer } from "lucide-react";
import { BarcodeSvg } from "@/components/barcode-svg";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";

export interface StrukPeminjamanData {
  idPeminjaman: number;
  namaPeminjam: string;
  namaAlat: string;
  jumlah: number;
  tglPinjam: string;
  tglKembaliRencana: string;
  status: string;
  unitBarcodes: string[];
}

export function printThermalStruk(data: StrukPeminjamanData) {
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

  const unitHtml =
    data.unitBarcodes.length > 0
      ? data.unitBarcodes
          .map((b) => `<div class="unit-item">• ${b}</div>`)
          .join("")
      : `<div class="unit-item">-</div>`;

  doc.open();
  doc.write(`<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="utf-8" />
  <title>Struk Peminjaman #${data.idPeminjaman}</title>
  <style>@page { size: 80mm 200mm; margin: 0; }</style>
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
    .title { font-size: 12px; font-weight: 700; margin: 0; }
    .muted { color: #4b5563; font-size: 9px; }
    .sep { border-top: 1px dashed #9ca3af; margin: 6px 0; }
    .row { display: flex; justify-content: space-between; gap: 8px; padding: 2px 0; }
    .unit-item { font-weight: 700; padding: 1px 0; }
    .barcode-box { margin: 8px 0; text-align: center; }
  </style>
</head>
<body>
  <div class="struk">
    <div class="center">
      <p class="title">STRUK PEMINJAMAN ALAT</p>
      <div class="muted">Peminjaman Alat Sterida</div>
      <div class="muted">SMK PGRI 2 Ponorogo</div>
    </div>
    <div class="sep"></div>
    <div class="row"><span>No. Transaksi</span><strong>#${data.idPeminjaman}</strong></div>
    <div class="row"><span>Peminjam</span><strong>${data.namaPeminjam}</strong></div>
    <div class="row"><span>Alat</span><strong>${data.namaAlat}</strong></div>
    <div class="row"><span>Jumlah</span><strong>${data.jumlah} unit</strong></div>
    <div class="row"><span>Tgl Pinjam</span><span>${data.tglPinjam}</span></div>
    <div class="row"><span>Rencana Kembali</span><span>${data.tglKembaliRencana}</span></div>
    <div class="sep"></div>
    <div><strong>Unit Dipinjam:</strong></div>
    ${unitHtml}
    <div class="sep"></div>
    <div class="barcode-box">
      <div class="muted">Kode Struk: PINJAM-${data.idPeminjaman}</div>
    </div>
    <div class="center muted">Simpan struk ini sebagai bukti peminjaman.</div>
  </div>
</body>
</html>`);
  doc.close();

  iframe.onload = () => {
    iframe.contentWindow?.focus();
    iframe.contentWindow?.print();
    setTimeout(() => {
      if (document.body.contains(iframe)) document.body.removeChild(iframe);
    }, 1000);
  };
}

export function StrukPeminjamanModal({
  data,
  onClose,
  allowPrint = true,
}: {
  data: StrukPeminjamanData | null;
  onClose: () => void;
  allowPrint?: boolean;
}) {
  return (
    <Modal
      open={Boolean(data)}
      onClose={onClose}
      title={`Struk Peminjaman #${data?.idPeminjaman ?? ""}`}
      description="Bukti resmi peminjaman alat Sterida — SMK PGRI 2 Ponorogo."
      maxWidth="max-w-md"
    >
      {data && (
        <div className="space-y-4">
          <div className="mx-auto max-w-[320px] rounded-xl border border-dashed border-slate-300 bg-white p-5 font-mono text-xs shadow-xs">
            <div className="text-center">
              <p className="text-sm font-bold text-slate-900">
                STRUK PEMINJAMAN ALAT
              </p>
              <p className="text-[11px] text-slate-500">
                Peminjaman Alat Sterida · SMK PGRI 2 Ponorogo
              </p>
              <div className="my-3 flex justify-center rounded-lg border border-slate-200 bg-white p-2.5">
                <BarcodeSvg
                  value={`PINJAM-${data.idPeminjaman}`}
                  height={40}
                  width={1.6}
                  fontSize={11}
                />
              </div>
            </div>

            <div className="space-y-1.5 border-t border-dashed border-slate-300 pt-2.5">
              <div className="flex justify-between">
                <span className="text-slate-500">No. Transaksi</span>
                <span className="font-bold text-slate-900">
                  #{data.idPeminjaman}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Peminjam</span>
                <span className="font-bold text-slate-900">
                  {data.namaPeminjam}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Alat</span>
                <span className="font-bold text-slate-900">
                  {data.namaAlat} ({data.jumlah} unit)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tgl Pinjam</span>
                <span>{data.tglPinjam}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Rencana Kembali</span>
                <span>{data.tglKembaliRencana}</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-500">Status</span>
                <StatusBadge value={data.status} />
              </div>
            </div>

            {data.unitBarcodes.length > 0 && (
              <div className="mt-3 border-t border-dashed border-slate-300 pt-2.5">
                <p className="mb-1.5 text-[11px] font-bold text-slate-700">
                  Unit Dipinjam:
                </p>
                <div className="space-y-2">
                  {data.unitBarcodes.map((code) => (
                    <div
                      key={code}
                      className="flex flex-col items-center rounded-lg border border-slate-200 bg-white p-2"
                    >
                      <BarcodeSvg
                        value={code}
                        height={28}
                        width={1.4}
                        fontSize={10}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
            <Button type="button" variant="outline" onClick={onClose}>
              Tutup
            </Button>
            {allowPrint && (
              <Button
                type="button"
                onClick={() => printThermalStruk(data)}
                className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
              >
                <Printer className="mr-1.5 h-4 w-4" />
                Cetak Struk
              </Button>
            )}
          </div>
        </div>
      )}
    </Modal>
  );
}
