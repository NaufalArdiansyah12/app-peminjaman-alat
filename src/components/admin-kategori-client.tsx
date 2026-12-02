"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  AlertTriangle,
  Boxes,
  FolderKanban,
  Layers,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TablePagination, paginate } from "@/components/table-pagination";
import { cn } from "@/lib/utils";

export interface KategoriItem {
  idKategori: number;
  namaKategori: string;
  deskripsi: string | null;
  jumlahAlat: number;
}

export function AdminKategoriClient({
  initialKategori,
}: {
  initialKategori: KategoriItem[];
}) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<KategoriItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<KategoriItem | null>(null);
  const [namaKategori, setNamaKategori] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function openCreate() {
    setEditing(null);
    setNamaKategori("");
    setDeskripsi("");
    setError(null);
    setFormOpen(true);
  }

  function openEdit(k: KategoriItem) {
    setEditing(k);
    setNamaKategori(k.namaKategori);
    setDeskripsi(k.deskripsi ?? "");
    setError(null);
    setFormOpen(true);
  }

  function closeForm() {
    setFormOpen(false);
    setEditing(null);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const url = editing
        ? `/api/kategori/${editing.idKategori}`
        : "/api/kategori";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ namaKategori, deskripsi: deskripsi || null }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Gagal menyimpan kategori.");
        return;
      }
      setFormOpen(false);
      setEditing(null);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteTarget) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`/api/kategori/${deleteTarget.idKategori}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error?.message ?? "Gagal menghapus kategori.");
        return;
      }
      setDeleteTarget(null);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  const totalKategori = initialKategori.length;
  const totalAlat = initialKategori.reduce((acc, k) => acc + k.jumlahAlat, 0);
  const kategoriKosong = initialKategori.filter(
    (k) => k.jumlahAlat === 0,
  ).length;

  const query = search.trim().toLowerCase();
  const filtered = initialKategori.filter((k) =>
    k.namaKategori.toLowerCase().includes(query),
  );

  const kpiCards = [
    {
      label: "Total Kategori",
      value: totalKategori,
      hint: "Kelompok alat terdaftar",
      icon: FolderKanban,
      iconClass: "bg-orange-50 text-[#F95715]",
    },
    {
      label: "Total Jenis Alat",
      value: totalAlat,
      hint: "Alat pada semua kategori",
      icon: Boxes,
      iconClass: "bg-blue-50 text-blue-600",
    },
    {
      label: "Kategori Kosong",
      value: kategoriKosong,
      hint: "Belum memiliki data alat",
      icon: Layers,
      iconClass: "bg-amber-50 text-amber-600",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
            Manajemen Inventaris
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Kategori Alat
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Kelola pengelompokan alat laboratorium RPL agar inventaris tetap
            terstruktur.
          </p>
        </div>
        <Button
          onClick={openCreate}
          className="bg-[#F95715] text-white shadow-sm hover:bg-[#e04b0e]"
        >
          <Plus className="mr-2 h-4 w-4" />
          Tambah Kategori
        </Button>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-3 gap-2.5 sm:gap-4">
        {kpiCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-4"
            >
              <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:gap-3">
                <div
                  className={cn(
                    "flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl",
                    card.iconClass,
                  )}
                >
                  <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] leading-tight font-medium text-slate-500 sm:text-xs">
                    {card.label}
                  </p>
                  <p className="text-lg font-bold text-slate-900 sm:text-xl">
                    {card.value}
                  </p>
                </div>
              </div>
              <p className="mt-2.5 hidden border-t border-slate-100 pt-2.5 text-[11px] text-slate-400 sm:block">
                {card.hint}
              </p>
            </div>
          );
        })}
      </div>

      {/* Table Card */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        {/* Card Toolbar */}
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Daftar Kategori
            </h2>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {filtered.length}
            </span>
          </div>
          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
            <Input
              className="bg-white pr-9 pl-9"
              placeholder="Cari nama kategori..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Cari kategori"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute top-2 right-2 rounded-md p-0.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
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
                <th className="hidden w-14 px-5 py-3 sm:table-cell">No</th>
                <th className="px-4 py-3 whitespace-nowrap sm:px-5">
                  Nama Kategori
                </th>
                <th className="hidden px-5 py-3 lg:table-cell">Deskripsi</th>
                <th className="px-4 py-3 whitespace-nowrap sm:px-5">Jumlah</th>
                <th className="px-4 py-3 sm:px-5">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12">
                    <div className="flex flex-col items-center justify-center text-center">
                      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400">
                        <FolderKanban className="h-6 w-6" />
                      </div>
                      <p className="text-sm font-semibold text-slate-800">
                        {query
                          ? "Kategori tidak ditemukan"
                          : "Belum ada kategori alat"}
                      </p>
                      <p className="mt-1 max-w-sm text-xs text-slate-500">
                        {query
                          ? `Tidak ada kategori yang cocok dengan "${search}". Coba kata kunci lain.`
                          : "Tambahkan kategori pertama untuk mulai mengelompokkan inventaris laboratorium."}
                      </p>
                      <div className="mt-4">
                        {query ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSearch("")}
                          >
                            <X className="mr-1.5 h-3.5 w-3.5" />
                            Bersihkan Pencarian
                          </Button>
                        ) : (
                          <Button
                            type="button"
                            size="sm"
                            onClick={openCreate}
                            className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
                          >
                            <Plus className="mr-1.5 h-3.5 w-3.5" />
                            Tambah Kategori
                          </Button>
                        )}
                      </div>
                    </div>
                  </td>
                </tr>
              ) : (
                paginate(filtered, page).items.map((k, index) => (
                  <tr
                    key={k.idKategori}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="hidden px-5 py-3.5 text-xs font-medium text-slate-400 sm:table-cell">
                      {String((paginate(filtered, page).page - 1) * 10 + index + 1).padStart(2, "0")}
                    </td>
                    <td className="px-4 py-3.5 sm:px-5">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-orange-50 text-[#EA580C]">
                          <FolderKanban className="h-4 w-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">
                            {k.namaKategori}
                          </p>
                          <p className="text-[11px] text-slate-400">
                            ID #{k.idKategori}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden max-w-md px-5 py-3.5 lg:table-cell">
                      <p
                        className={cn(
                          "line-clamp-2 text-sm",
                          k.deskripsi
                            ? "text-slate-600"
                            : "text-slate-400 italic",
                        )}
                        title={k.deskripsi ?? undefined}
                      >
                        {k.deskripsi || "Belum ada deskripsi"}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 sm:px-5">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium whitespace-nowrap",
                          k.jumlahAlat > 0
                            ? "border-blue-200/80 bg-blue-50 text-blue-700"
                            : "border-slate-200 bg-slate-50 text-slate-500",
                        )}
                      >
                        <Boxes className="h-3.5 w-3.5" />
                        {k.jumlahAlat} alat
                      </span>
                    </td>
                    <td className="px-4 py-3.5 sm:px-5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEdit(k)}
                          aria-label={`Edit kategori ${k.namaKategori}`}
                          title="Edit kategori"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Edit</span>
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          onClick={() => {
                            setError(null);
                            setDeleteTarget(k);
                          }}
                          aria-label={`Hapus kategori ${k.namaKategori}`}
                          title="Hapus kategori"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span className="hidden sm:inline">Hapus</span>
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

        {/* Table Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/40 px-5 py-3 text-xs text-slate-500">
          <span>
            Menampilkan{" "}
            <span className="font-semibold text-slate-700">
              {filtered.length}
            </span>{" "}
            dari{" "}
            <span className="font-semibold text-slate-700">
              {totalKategori}
            </span>{" "}
            kategori
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Boxes className="h-3.5 w-3.5 text-slate-400" />
            {totalAlat} jenis alat terdaftar
          </span>
        </div>
      </div>

      {/* Modal Tambah / Edit Kategori */}
      <Modal
        open={formOpen}
        onClose={closeForm}
        title={editing ? "Edit Kategori" : "Tambah Kategori Baru"}
        description={
          editing
            ? `Perbarui informasi kategori "${editing.namaKategori}".`
            : "Buat kelompok baru untuk mengelompokkan alat laboratorium."
        }
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <Label htmlFor="nama-kategori">
              <span>
                Nama Kategori <span className="text-rose-500">*</span>
              </span>
            </Label>
            <Input
              id="nama-kategori"
              required
              maxLength={50}
              value={namaKategori}
              onChange={(e) => setNamaKategori(e.target.value)}
              placeholder="Contoh: Perangkat Jaringan"
              autoFocus
            />
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Nama kategori harus unik.</span>
              <span className="text-slate-400">{namaKategori.length}/50</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="deskripsi-kategori">Deskripsi</Label>
            <textarea
              id="deskripsi-kategori"
              rows={3}
              maxLength={255}
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Deskripsi singkat mengenai kategori ini (opsional)."
              className="w-full resize-none rounded-md border border-slate-200 bg-white px-3 py-2 text-sm shadow-xs outline-none transition placeholder:text-slate-400 focus-visible:border-[#F95715] focus-visible:ring-[3px] focus-visible:ring-[#F95715]/20"
            />
            <div className="flex justify-end text-[11px] text-slate-400">
              {deskripsi.length}/255
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={closeForm}
              disabled={loading}
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
            >
              {loading
                ? "Menyimpan..."
                : editing
                  ? "Simpan Perubahan"
                  : "Simpan Kategori"}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Konfirmasi Hapus Kategori */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Hapus Kategori"
        description="Tindakan ini tidak dapat dibatalkan."
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2.5 text-sm text-rose-700"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-start gap-3 rounded-xl border border-rose-200/80 bg-rose-50/70 p-3.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <AlertTriangle className="h-4 w-4" />
            </div>
            <p className="text-sm leading-relaxed text-slate-600">
              Apakah Anda yakin ingin menghapus kategori{" "}
              <strong className="font-semibold text-slate-900">
                {deleteTarget?.namaKategori}
              </strong>
              ?
            </p>
          </div>

          {deleteTarget && deleteTarget.jumlahAlat > 0 && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800">
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>
                Kategori ini masih digunakan oleh{" "}
                <strong>{deleteTarget.jumlahAlat} alat</strong>. Pindahkan alat
                tersebut ke kategori lain sebelum menghapus.
              </span>
            </div>
          )}

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeleteTarget(null)}
              disabled={loading}
            >
              Batal
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={
                loading || Boolean(deleteTarget && deleteTarget.jumlahAlat > 0)
              }
              onClick={handleDeleteConfirm}
            >
              {loading ? "Menghapus..." : "Ya, Hapus"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
