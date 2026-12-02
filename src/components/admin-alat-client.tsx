"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Barcode,
  Boxes,
  CheckCircle2,
  Package,
  Pencil,
  Plus,
  Printer,
  Search,
  Trash2,
  X,
} from "lucide-react";
import type { KategoriItem } from "@/components/admin-kategori-client";
import { BarcodeSvg } from "@/components/barcode-svg";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ModernSelect } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type {
  InventarisAlatItem,
  UnitBarcodeItem,
} from "@/services/alat.service";

export function AdminAlatClient({
  initialAlat,
  kategoriList,
}: {
  initialAlat: InventarisAlatItem[];
  kategoriList: KategoriItem[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [filterTab, setFilterTab] = useState<string>("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<InventarisAlatItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<InventarisAlatItem | null>(
    null,
  );
  const [labelModal, setLabelModal] = useState<{
    alat: {
      idAlat: number;
      kodeAlat: string;
      barcode: string | null;
      namaAlat: string;
      stok: number;
    };
    unitBarcodes: UnitBarcodeItem[];
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const printAreaRef = useRef<HTMLDivElement>(null);

  function handlePrintLabels() {
    if (!printAreaRef.current || !labelModal) return;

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

    const svgs = Array.from(
      printAreaRef.current.querySelectorAll("[data-label-card]"),
    ).map((el) => el.outerHTML);

    doc.open();
    doc.write(`<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Label Barcode - ${labelModal.alat.namaAlat}</title>
  <style>
    @page { size: A4; margin: 14mm; }
    * { box-sizing: border-box; font-family: system-ui, -apple-system, sans-serif; }
    body { margin: 0; padding: 16px; color: #0f172a; }
    .header { margin-bottom: 18px; border-bottom: 1px solid #e2e8f0; padding-bottom: 10px; }
    .header h1 { margin: 0; font-size: 16px; }
    .header p { margin: 4px 0 0; font-size: 11px; color: #64748b; }
    .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
    .label-card {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      border: 1.5px dashed #94a3b8;
      border-radius: 10px;
      padding: 16px 18px;
      text-align: center;
      break-inside: avoid;
      page-break-inside: avoid;
      background: #ffffff;
    }
    .label-title {
      display: block;
      width: 100%;
      text-align: center;
      font-size: 12px;
      font-weight: 600;
      color: #ea580c;
      margin-bottom: 4px;
    }
    .label-master {
      grid-column: span 2;
      background: #f8fafc;
      padding: 18px 20px;
    }
    .label-master .label-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      color: #475569;
      margin-bottom: 6px;
    }
    svg { max-width: 100%; height: auto; display: block; margin: 0 auto; }
  </style>
</head>
<body>
  <div class="header">
    <h1>Label Barcode Barang: ${labelModal.alat.namaAlat}</h1>
    <p>Peminjaman Alat Sterida · SMK PGRI 2 Ponorogo · Total ${labelModal.unitBarcodes.length} unit</p>
  </div>
  <div class="grid">
    ${svgs.join("")}
  </div>
</body>
</html>`);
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

  const [form, setForm] = useState({
    idKategori: kategoriList[0]?.idKategori ?? 0,
    barcode: "",
    namaAlat: "",
    stok: 0,
    kondisi: "baik" as "baik" | "rusak ringan" | "rusak berat",
    keterangan: "",
  });

  function openCreate() {
    setEditing(null);
    setForm({
      idKategori: kategoriList[0]?.idKategori ?? 0,
      barcode: "",
      namaAlat: "",
      stok: 1,
      kondisi: "baik",
      keterangan: "",
    });
    setError(null);
    setFormOpen(true);
  }

  async function openLabelModal(idAlat: number) {
    const res = await fetch(`/api/alat/${idAlat}/barcodes`);
    if (res.ok) {
      const data = await res.json();
      setLabelModal(data);
    }
  }

  function openEdit(a: InventarisAlatItem) {
    setEditing(a);
    setForm({
      idKategori: a.idKategori,
      barcode: a.barcode ?? a.kodeAlat,
      namaAlat: a.namaAlat,
      stok: a.stokTersedia,
      kondisi: a.kondisi,
      keterangan: a.keterangan ?? "",
    });
    setError(null);
    setFormOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const url = editing ? `/api/alat/${editing.idAlat}` : "/api/alat";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          barcode: form.barcode.trim(),
          keterangan: form.keterangan.trim() || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data?.error?.details?.[0]?.message ??
            data?.error?.message ??
            "Gagal menyimpan data alat.",
        );
        return;
      }
      setFormOpen(false);
      setEditing(null);
      router.refresh();
      if (!editing && data?.idAlat) {
        await openLabelModal(data.idAlat);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/alat/${deleteTarget.idAlat}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Gagal menghapus alat.");
        return;
      }
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const totalJenis = initialAlat.length;
  const totalUnit = initialAlat.reduce((s, a) => s + a.totalAset, 0);
  const tersediaCount = initialAlat.filter((a) => a.stokTersedia > 0).length;
  const habisCount = initialAlat.filter((a) => a.stokTersedia === 0).length;
  const rusakCount = initialAlat.filter((a) => a.kondisi !== "baik").length;

  const filtered = initialAlat.filter((a) => {
    const matchTab =
      filterTab === "all"
        ? true
        : filterTab === "tersedia"
          ? a.stokTersedia > 0
          : filterTab === "habis"
            ? a.stokTersedia === 0
            : a.kondisi !== "baik";

    const q = search.trim().toLowerCase();
    const matchQ =
      !q ||
      a.namaAlat.toLowerCase().includes(q) ||
      a.kodeAlat.toLowerCase().includes(q) ||
      (a.barcode ?? "").toLowerCase().includes(q);

    return matchTab && matchQ;
  });

  const tabs = [
    { key: "all", label: `Semua (${totalJenis})` },
    { key: "tersedia", label: `Tersedia (${tersediaCount})` },
    { key: "habis", label: `Stok Habis (${habisCount})` },
    { key: "rusak", label: `Perlu Perhatian (${rusakCount})` },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
            Manajemen Inventaris
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Inventaris & Barcode Alat
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola stok barang, barcode pabrik, dan pantau ketersediaan aset lab RPL.
          </p>
        </div>
        <Button
          onClick={openCreate}
          className="bg-[#F95715] text-white shadow-sm hover:bg-[#e04b0e]"
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Alat
        </Button>
      </div>

      {/* 4 KPI cards */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-[#F95715]">
              <Package className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Total Jenis Alat
              </p>
              <p className="text-xl font-bold text-slate-900">{totalJenis}</p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Jenis peralatan terdaftar
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Boxes className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Total Unit Aset
              </p>
              <p className="text-xl font-bold text-slate-900">{totalUnit}</p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Gabungan stok tersedia & dipinjam
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Alat Siap Pinjam
              </p>
              <p className="text-xl font-bold text-slate-900">
                {tersediaCount}
              </p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Jenis alat dengan stok &gt; 0
          </p>
        </div>
        <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">
                Kondisi Rusak
              </p>
              <p className="text-xl font-bold text-slate-900">{rusakCount}</p>
            </div>
          </div>
          <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
            Rusak ringan maupun berat
          </p>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setFilterTab(tab.key)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
              filterTab === tab.key
                ? "border-[#F95715] bg-[#FFF1EB] text-[#EA580C]"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50",
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {/* Card Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Daftar Inventaris Alat
            </h2>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {filtered.length}
            </span>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
            <Input
              className="bg-white pr-9 pl-9"
              placeholder="Cari nama, kode, barcode..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute top-2.5 right-2 rounded-md p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                aria-label="Bersihkan pencarian"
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
                <th className="px-5 py-3">Kode / Barcode</th>
                <th className="px-4 py-3">Nama Alat</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Kondisi</th>
                <th className="px-4 py-3">Tersedia</th>
                <th className="px-4 py-3">Dipinjam</th>
                <th className="px-4 py-3">Total Aset</th>
                <th className="px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-8 text-center text-slate-500"
                  >
                    Tidak ada data alat yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filtered.map((a) => (
                  <tr
                    key={a.idAlat}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-4 py-3">
                      <div className="font-mono text-xs font-semibold text-slate-800 mb-1">
                        {a.kodeAlat}
                      </div>
                      <BarcodeSvg
                        value={a.barcode || a.kodeAlat}
                        height={24}
                        width={1.1}
                        fontSize={9}
                      />
                    </td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {a.namaAlat}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {a.namaKategori}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge value={a.kondisi} />
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {a.stokTersedia}
                    </td>
                    <td className="px-4 py-3 font-medium text-blue-600">
                      {a.sedangDipinjam}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {a.totalAset}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openLabelModal(a.idAlat)}
                          title="Lihat Barcode Pabrik & Label Unit"
                        >
                          <Barcode className="mr-1 h-3.5 w-3.5 text-[#F95715]" />
                          Label ({a.jumlahLabelUnit})
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(a)}
                        >
                          <Pencil className="mr-1 h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          onClick={() => {
                            setError(null);
                            setDeleteTarget(a);
                          }}
                        >
                          <Trash2 className="mr-1 h-3.5 w-3.5" />
                          Hapus
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
          Menampilkan {filtered.length} dari {totalJenis} alat
        </div>
      </div>

      {/* Modal Tambah / Edit Alat */}
      <Modal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        title={editing ? `Edit Alat: ${editing.namaAlat}` : "Tambah Alat Baru"}
        description="Masukkan barcode pabrik untuk otomatis menghasilkan label unit per stok."
      >
        <form onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-2">
          {error && (
            <div className="sm:col-span-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}
          <div className="space-y-1.5">
            <Label>Kategori</Label>
            <ModernSelect
              value={String(form.idKategori)}
              onValueChange={(val) =>
                setForm({ ...form, idKategori: Number(val) })
              }
              options={kategoriList.map((k) => ({
                value: String(k.idKategori),
                label: k.namaKategori,
              }))}
              placeholder="Pilih kategori..."
            />
          </div>
          <div className="space-y-1.5">
            <Label>Barcode Pabrik (Hanya Angka)</Label>
            <Input
              inputMode="numeric"
              pattern="[0-9]*"
              minLength={2}
              maxLength={30}
              value={form.barcode}
              onChange={(e) =>
                setForm({
                  ...form,
                  barcode: e.target.value.replace(/\D/g, ""),
                })
              }
              placeholder="Opsional; kosong akan memakai kode alat otomatis"
            />
          </div>
          <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
            <p className="text-xs font-medium text-slate-600">
              Pratinjau Barcode Pabrik
            </p>
            <div className="flex min-h-[64px] items-center justify-center rounded-lg border border-slate-200/80 bg-white px-4 py-2">
              <BarcodeSvg
                value={form.barcode}
                height={40}
                width={1.6}
                fontSize={12}
              />
            </div>
            {!form.barcode && (
              <p className="text-xs text-slate-500">
                Kosong: database otomatis memakai kode alat sebagai barcode.
              </p>
            )}
          </div>
          <div className="space-y-1">
            <Label>Nama Alat</Label>
            <Input
              required
              maxLength={100}
              value={form.namaAlat}
              onChange={(e) => setForm({ ...form, namaAlat: e.target.value })}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Stok Tersedia (Angka)</Label>
            <Input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              required
              value={String(form.stok)}
              onChange={(e) => {
                const digits = e.target.value.replace(/\D/g, "");
                setForm({ ...form, stok: digits ? Number(digits) : 0 });
              }}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Kondisi</Label>
            <ModernSelect
              value={form.kondisi}
              onValueChange={(val) =>
                setForm({
                  ...form,
                  kondisi: val as "baik" | "rusak ringan" | "rusak berat",
                })
              }
              options={[
                { value: "baik", label: "Baik" },
                { value: "rusak ringan", label: "Rusak Ringan" },
                { value: "rusak berat", label: "Rusak Berat" },
              ]}
            />
          </div>
          <div className="sm:col-span-2 space-y-1">
            <Label>Keterangan</Label>
            <Input
              maxLength={255}
              value={form.keterangan}
              onChange={(e) => setForm({ ...form, keterangan: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2 flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setFormOpen(false);
                setEditing(null);
              }}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
            >
              {loading ? "Menyimpan..." : "Simpan"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Konfirmasi Hapus Alat */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Alat"
        description="Tindakan ini tidak dapat dibatalkan."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          {error && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {error}
            </div>
          )}
          <p className="text-sm text-slate-600">
            Apakah Anda yakin ingin menghapus{" "}
            <strong className="text-slate-900">{deleteTarget?.namaAlat}</strong>{" "}
            ({deleteTarget?.kodeAlat})?
          </p>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={loading}
              onClick={handleDeleteConfirm}
            >
              {loading ? "Menghapus..." : "Ya, Hapus"}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal Label Barcode (Barcode 1 Pabrik + Barcode 2 per Unit Stok) */}
      <Modal
        open={Boolean(labelModal)}
        onClose={() => setLabelModal(null)}
        title={`Barcode & Label Barang: ${labelModal?.alat.namaAlat ?? ""}`}
        description="Barcode 1 (Pabrik) dan Barcode 2 (Label otomatis berbeda tiap unit stok)."
        maxWidth="max-w-2xl"
      >
        {labelModal && (
          <div ref={printAreaRef} className="space-y-5">
            {/* Barcode 1: Barcode Pabrik */}
            <div
              data-label-card
              className="label-card label-master rounded-xl border border-slate-200 bg-slate-50/70 p-4"
            >
              <div className="label-title mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Barcode 1 — Barcode Pabrik / Master
                </span>
                <span className="font-mono text-xs text-slate-500">
                  Kode: {labelModal.alat.kodeAlat}
                </span>
              </div>
              <div className="flex items-center justify-center rounded-lg border border-slate-200 bg-white p-3">
                <BarcodeSvg
                  value={labelModal.alat.barcode || labelModal.alat.kodeAlat}
                  height={44}
                  width={1.8}
                  fontSize={12}
                />
              </div>
            </div>

            {/* Barcode 2: Barcode Label per Unit Stok */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600">
                  Barcode 2 — Label Unit Barang ({labelModal.unitBarcodes.length}{" "}
                  Stok)
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handlePrintLabels}
                >
                  <Printer className="mr-1.5 h-3.5 w-3.5" />
                  Cetak Label
                </Button>
              </div>

              {labelModal.unitBarcodes.length === 0 ? (
                <p className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-500">
                  Belum ada barcode label unit untuk barang ini.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {labelModal.unitBarcodes.map((u) => (
                    <div
                      key={u.idUnit}
                      data-label-card
                      className="label-card flex flex-col items-center rounded-xl border border-slate-200 bg-white p-3"
                    >
                      <span className="label-title mb-1 text-[11px] font-semibold text-[#EA580C]">
                        Unit #{String(u.unitKe).padStart(3, "0")} —{" "}
                        {labelModal.alat.namaAlat}
                      </span>
                      <BarcodeSvg
                        value={u.kodeBarcodeUnit}
                        height={38}
                        width={1.5}
                        fontSize={11}
                      />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex justify-end border-t border-slate-100 pt-4">
              <Button
                type="button"
                onClick={() => setLabelModal(null)}
                className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
              >
                Selesai
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
