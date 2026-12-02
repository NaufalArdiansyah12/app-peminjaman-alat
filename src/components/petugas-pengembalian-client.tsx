"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Printer, RotateCcw, Trash2 } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { StrukPeminjamanModal } from "@/components/struk-peminjaman-modal";
import { TablePagination, paginate } from "@/components/table-pagination";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ModernSelect } from "@/components/ui/select";
import type { PeminjamanItem } from "@/services/peminjaman.service";
import type { PengembalianItem } from "@/services/pengembalian.service";

function hitungPreviewDenda(
  tglRencana: string,
  tglKembali: string,
  jumlah: number,
) {
  if (!tglRencana || !tglKembali) return { hari: 0, denda: 0 };
  const msRencana = new Date(`${tglRencana}T00:00:00Z`).getTime();
  const msKembali = new Date(`${tglKembali}T00:00:00Z`).getTime();
  const diffDays = Math.floor((msKembali - msRencana) / (1000 * 60 * 60 * 24));
  const hari = Math.max(0, diffDays);
  const denda = hari * 2000 * jumlah;
  return { hari, denda };
}

export function PetugasPengembalianClient({
  aktifPinjam,
  riwayatKembali,
  borrowedUnitsMap,
}: {
  aktifPinjam: PeminjamanItem[];
  riwayatKembali: PengembalianItem[];
  borrowedUnitsMap: Record<number, string[]>;
}) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const [target, setTarget] = useState<PeminjamanItem | null>(null);
  const [strukTarget, setStrukTarget] = useState<PeminjamanItem | null>(null);
  const [aktifPage, setAktifPage] = useState(1);
  const [riwayatPage, setRiwayatPage] = useState(1);
  const [returnScanInput, setReturnScanInput] = useState("");
  const [scannedReturnBarcodes, setScannedReturnBarcodes] = useState<string[]>(
    [],
  );
  const [fallbackValidBarcodes, setFallbackValidBarcodes] = useState<string[]>(
    [],
  );
  const [scanFeedback, setScanFeedback] = useState<{
    type: "ok" | "error";
    text: string;
  } | null>(null);
  const [lunasiTarget, setLunasiTarget] = useState<PengembalianItem | null>(
    null,
  );
  const [tglKembali, setTglKembali] = useState(today);
  const [kondisiKembali, setKondisiKembali] = useState<
    "baik" | "rusak ringan" | "rusak berat"
  >("baik");
  const [catatan, setCatatan] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const preview = target
    ? hitungPreviewDenda(target.tglKembaliRencana, tglKembali, target.jumlah)
    : { hari: 0, denda: 0 };

  const expectedUnits = target ? (borrowedUnitsMap[target.idPeminjaman] ?? []) : [];

  async function openReturnModal(item: PeminjamanItem) {
    setError(null);
    setTarget(item);
    setTglKembali(today);
    setKondisiKembali("baik");
    setCatatan("");
    setReturnScanInput("");
    setScannedReturnBarcodes([]);
    setScanFeedback(null);
    setFallbackValidBarcodes([]);

    const linked = borrowedUnitsMap[item.idPeminjaman] ?? [];
    if (linked.length === 0) {
      const res = await fetch(`/api/alat/${item.idAlat}/barcodes`);
      if (res.ok) {
        const data = await res.json();
        const codes = (
          (data.unitBarcodes ?? []) as Array<{ kodeBarcodeUnit: string }>
        ).map((u) => u.kodeBarcodeUnit);
        setFallbackValidBarcodes(codes);
      }
    }
  }

  function addReturnBarcode(code: string) {
    if (!target) return;
    const clean = code.trim();
    if (!clean) return;
    setError(null);

    const allowedList =
      expectedUnits.length > 0 ? expectedUnits : fallbackValidBarcodes;

    if (allowedList.length > 0 && !allowedList.includes(clean)) {
      setScanFeedback({
        type: "error",
        text: `Tidak sesuai! Barcode "${clean}" bukan barang yang dipinjam (${target.namaAlat}).`,
      });
      return;
    }
    if (scannedReturnBarcodes.includes(clean)) {
      setScanFeedback({
        type: "error",
        text: `Barcode "${clean}" sudah di-scan sebelumnya.`,
      });
      return;
    }
    setScannedReturnBarcodes((prev) => [...prev, clean]);
    setScanFeedback({
      type: "ok",
      text: `Sesuai! Barcode "${clean}" berhasil diverifikasi.`,
    });
    setReturnScanInput("");
  }

  async function handleReturn(e: React.FormEvent) {
    e.preventDefault();
    if (!target) return;
    if (
      scannedReturnBarcodes.length === 0 ||
      (expectedUnits.length > 0 &&
        scannedReturnBarcodes.length !== expectedUnits.length)
    ) {
      setError(
        "Wajib scan barcode barang terlebih dahulu sebelum melanjutkan proses pengembalian.",
      );
      return;
    }
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch(
        `/api/peminjaman/${target.idPeminjaman}/kembalikan`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            tglKembali,
            kondisiKembali,
            catatan: catatan.trim() || null,
            returnedBarcodes:
              expectedUnits.length > 0 ? scannedReturnBarcodes : undefined,
          }),
        },
      );
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Gagal memproses pengembalian.");
        return;
      }
      setMessage(data.pesan);
      setTarget(null);
      setCatatan("");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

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
      setMessage(data.message);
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
          Pengembalian Alat
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Proses Pengembalian Alat
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Catat pengembalian alat yang sedang dipinjam beserta kondisi fisik dan denda.
        </p>
      </div>

      {message && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {message}
        </div>
      )}
      {error && !target && !lunasiTarget && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {/* Table Card: Sedang Dipinjam */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Daftar Alat Sedang Dipinjam
          </h2>
          <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            {aktifPinjam.length}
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
                <th className="px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {aktifPinjam.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-10 text-center text-slate-500"
                  >
                    Tidak ada peminjaman aktif yang perlu dikembalikan.
                  </td>
                </tr>
              ) : (
                paginate(aktifPinjam, aktifPage).items.map((item) => (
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
                    <td className="px-4 py-3.5">{item.namaAlat}</td>
                    <td className="px-4 py-3.5">{item.jumlah}</td>
                    <td className="px-4 py-3.5">{item.tglPinjam}</td>
                    <td className="px-4 py-3.5">{item.tglKembaliRencana}</td>
                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setStrukTarget(item)}
                          title="Cetak ulang struk peminjaman"
                        >
                          <Printer className="mr-1 h-3.5 w-3.5" />
                          Cetak Struk
                        </Button>
                        <Button
                          size="sm"
                          className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
                          onClick={() => openReturnModal(item)}
                        >
                          <RotateCcw className="mr-1 h-3.5 w-3.5" />
                          Proses Kembali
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
          page={aktifPage}
          totalItems={aktifPinjam.length}
          onPageChange={setAktifPage}
        />
      </div>

      {/* Table Card: Riwayat & Pelunasan Denda */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center gap-2.5 border-b border-slate-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-slate-900">
            Riwayat Pengembalian & Pelunasan Denda
          </h2>
          <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
            {riwayatKembali.slice(0, 15).length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-4 py-3">Peminjam</th>
                <th className="px-4 py-3">Alat</th>
                <th className="px-4 py-3">Tgl Kembali</th>
                <th className="px-4 py-3">Kondisi</th>
                <th className="px-4 py-3">Denda</th>
                <th className="px-4 py-3">Status Denda</th>
                <th className="px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginate(riwayatKembali, riwayatPage).items.map((r) => (
                <tr
                  key={r.idPengembalian}
                  className="transition-colors hover:bg-[#FFF8F5]"
                >
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {r.namaPeminjam}
                  </td>
                  <td className="px-4 py-3.5">{r.namaAlat}</td>
                  <td className="px-4 py-3.5">{r.tglKembali}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge value={r.kondisiKembali} />
                  </td>
                  <td className="px-4 py-3.5">
                    Rp{r.denda.toLocaleString("id-ID")}
                  </td>
                  <td className="px-4 py-3.5">
                    <StatusBadge value={r.statusDenda} />
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    {r.statusDenda === "belum_lunas" && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setError(null);
                          setLunasiTarget(r);
                        }}
                      >
                        <CheckCircle2 className="mr-1 h-3.5 w-3.5 text-emerald-600" />
                        Tandai Lunas
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TablePagination
          page={riwayatPage}
          totalItems={riwayatKembali.length}
          onPageChange={setRiwayatPage}
        />
      </div>

      {/* Modal Proses Pengembalian */}
      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title={`Proses Pengembalian #${target?.idPeminjaman ?? ""}`}
        description={`${target?.namaAlat ?? ""} (${target?.jumlah ?? 0} unit) — ${target?.namaPeminjam ?? ""}`}
      >
        <form onSubmit={handleReturn} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label>Tanggal Kembali Aktual</Label>
              <Input
                type="date"
                required
                value={tglKembali}
                onChange={(e) => setTglKembali(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Kondisi Alat Saat Kembali</Label>
              <ModernSelect
                value={kondisiKembali}
                onValueChange={(val) =>
                  setKondisiKembali(
                    val as "baik" | "rusak ringan" | "rusak berat",
                  )
                }
                options={[
                  { value: "baik", label: "Baik" },
                  { value: "rusak ringan", label: "Rusak Ringan" },
                  { value: "rusak berat", label: "Rusak Berat" },
                ]}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <Label>Catatan (Opsional)</Label>
            <Input
              maxLength={255}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              placeholder="Keterangan kondisi / kelengkapan"
            />
          </div>

          <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
            <div className="flex items-center justify-between">
              <Label>
                Verifikasi Scan Barcode Unit (
                {scannedReturnBarcodes.length} /{" "}
                {expectedUnits.length > 0 ? expectedUnits.length : target?.jumlah ?? 0}
                )
              </Label>
              <span className="text-[11px] text-slate-400">
                {expectedUnits.length > 0
                  ? "Harus sesuai unit yang dipinjam"
                  : "Opsional (transaksi lama tanpa data unit)"}
              </span>
            </div>
            <div className="flex gap-2">
              <Input
                autoFocus
                value={returnScanInput}
                onChange={(e) => setReturnScanInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addReturnBarcode(returnScanInput);
                  }
                }}
                placeholder="Scan barcode unit yang dikembalikan..."
              />
              <Button
                type="button"
                variant="outline"
                onClick={() => addReturnBarcode(returnScanInput)}
              >
                Scan
              </Button>
            </div>
            {scanFeedback && (
              <div
                className={
                  scanFeedback.type === "ok"
                    ? "rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800"
                    : "rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700"
                }
              >
                {scanFeedback.text}
              </div>
            )}

            {scannedReturnBarcodes.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-semibold text-slate-600">
                  Barang yang sudah di-scan:
                </p>
                <div className="space-y-1.5">
                  {scannedReturnBarcodes.map((code, idx) => (
                    <div
                      key={code}
                      className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 text-xs"
                    >
                      <span className="font-mono font-semibold text-emerald-900">
                        Unit {idx + 1}: {code} · Sesuai
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setScannedReturnBarcodes((prev) =>
                            prev.filter((c) => c !== code),
                          )
                        }
                        className="text-emerald-700 hover:text-rose-600"
                        aria-label="Hapus barcode"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {expectedUnits.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {expectedUnits.map((code) => {
                  const ok = scannedReturnBarcodes.includes(code);
                  return (
                    <span
                      key={code}
                      className={
                        ok
                          ? "inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-800"
                          : "inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-[11px] text-slate-500"
                      }
                    >
                      {code}
                      {ok && (
                        <button
                          type="button"
                          onClick={() =>
                            setScannedReturnBarcodes((prev) =>
                              prev.filter((c) => c !== code),
                            )
                          }
                          className="text-emerald-700 hover:text-rose-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      )}
                    </span>
                  );
                })}
              </div>
            )}
          </div>
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Keterlambatan</span>
              <span className="font-semibold">{preview.hari} hari</span>
            </div>
            <div className="mt-1 flex items-center justify-between">
              <span className="text-slate-600">Estimasi Denda</span>
              <span className="font-bold text-[#F95715]">
                Rp{preview.denda.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setTarget(null)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={
                loading ||
                scannedReturnBarcodes.length === 0 ||
                (expectedUnits.length > 0 &&
                  scannedReturnBarcodes.length !== expectedUnits.length)
              }
              className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
            >
              {loading ? "Memproses..." : "Simpan Pengembalian"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Konfirmasi Pelunasan Denda */}
      <Modal
        open={Boolean(lunasiTarget)}
        onClose={() => setLunasiTarget(null)}
        title="Konfirmasi Pelunasan Denda"
        description="Pastikan pembayaran denda sudah diterima."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Tandai lunas denda atas nama{" "}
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

      {/* Modal Cetak Ulang Struk Peminjaman */}
      <StrukPeminjamanModal
        data={
          strukTarget
            ? {
                idPeminjaman: strukTarget.idPeminjaman,
                namaPeminjam: strukTarget.namaPeminjam,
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
        allowPrint
      />
    </div>
  );
}
