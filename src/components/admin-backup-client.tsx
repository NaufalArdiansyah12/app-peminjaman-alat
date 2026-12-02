"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileJson,
  RefreshCw,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import type { BackupPayload, TableSummary } from "@/services/backup.service";

interface AdminBackupClientProps {
  summaries: TableSummary[];
}

export function AdminBackupClient({ summaries }: AdminBackupClientProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [downloading, setDownloading] = useState(false);
  const [restoring, setRestoring] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);
  const [parsedBackup, setParsedBackup] = useState<BackupPayload | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const totalRows = summaries.reduce((acc, item) => acc + item.rows, 0);

  async function handleDownloadBackup() {
    setError(null);
    setSuccess(null);
    setDownloading(true);
    try {
      const res = await fetch("/api/admin/backup", { method: "GET" });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Gagal membuat backup database.");
      }

      const blob = await res.blob();
      const disposition = res.headers.get("Content-Disposition") ?? "";
      const match = disposition.match(/filename="([^"]+)"/);
      const filename =
        match?.[1] ??
        `backup-peminjaman-alat-${new Date().toISOString().slice(0, 10)}.json`;

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      setSuccess(`Backup berhasil diunduh (${filename}).`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal mengunduh backup database.",
      );
    } finally {
      setDownloading(false);
    }
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    setError(null);
    setSuccess(null);
    setParsedBackup(null);
    setSelectedFileName(null);

    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".json")) {
      setError("File harus berformat .json.");
      return;
    }

    try {
      const text = await file.text();
      const json = JSON.parse(text) as BackupPayload;
      if (
        !json ||
        typeof json !== "object" ||
        json.version !== 1 ||
        !json.tables ||
        typeof json.tables !== "object" ||
        Array.isArray(json.tables)
      ) {
        throw new Error(
          "Struktur file backup tidak valid. Pastikan file berasal dari fitur Backup aplikasi ini.",
        );
      }

      setSelectedFileName(file.name);
      setParsedBackup(json);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Gagal membaca file JSON backup.",
      );
    }
  }

  async function handleConfirmRestore() {
    if (!parsedBackup) return;
    setError(null);
    setSuccess(null);
    setRestoring(true);

    try {
      const res = await fetch("/api/admin/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsedBackup),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || "Gagal melakukan restore database.");
      }

      const restoredCount = Array.isArray(data.restoredTables)
        ? data.restoredTables.length
        : 0;
      setSuccess(
        `Restore database berhasil! ${restoredCount} tabel telah dipulihkan.`,
      );
      setConfirmOpen(false);
      setParsedBackup(null);
      setSelectedFileName(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Terjadi kesalahan saat restore database.",
      );
      setConfirmOpen(false);
    } finally {
      setRestoring(false);
    }
  }

  const previewTables = parsedBackup
    ? Object.entries(parsedBackup.tables).map(([name, rows]) => ({
        name,
        rows: Array.isArray(rows) ? rows.length : 0,
      }))
    : [];

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
          Pemeliharaan Sistem
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Backup & Restore Database
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Unduh salinan lengkap database MySQL atau pulihkan data dari file
          backup JSON.
        </p>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {success && (
        <div className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Card Backup */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-[#F95715]">
              <Download className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Backup Database
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Ekspor seluruh tabel dan data saat ini ke dalam satu file{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-700">
                .json
              </code>{" "}
              untuk disimpan sebagai cadangan.
            </p>
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <Button
              type="button"
              onClick={handleDownloadBackup}
              disabled={downloading}
              className="h-10 w-full rounded-xl bg-[#F95715] text-white hover:bg-[#e04b0e]"
            >
              {downloading ? (
                <>
                  <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                  Menyiapkan Backup...
                </>
              ) : (
                <>
                  <Download className="mr-2 h-4 w-4" />
                  Unduh File Backup (.json)
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Card Restore */}
        <div className="flex flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div>
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Upload className="h-5 w-5" />
            </div>
            <h2 className="text-base font-semibold text-slate-900">
              Restore Database
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Pulihkan data dari file backup{" "}
              <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs font-medium text-slate-700">
                .json
              </code>
              . Data yang ada saat ini akan diganti dengan isi file backup.
            </p>

            <div className="mt-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="block w-full cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50/70 px-3 py-2.5 text-xs text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-200/80 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-300/80"
              />
            </div>

            {parsedBackup && (
              <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
                <div className="flex items-center gap-2 font-semibold text-slate-800">
                  <FileJson className="h-4 w-4 text-[#F95715]" />
                  <span className="truncate">{selectedFileName}</span>
                </div>
                <p className="mt-1 text-slate-500">
                  Dibuat:{" "}
                  {parsedBackup.createdAt
                    ? new Date(parsedBackup.createdAt).toLocaleString("id-ID")
                    : "-"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {previewTables.map((t) => (
                    <span
                      key={t.name}
                      className="rounded-md border border-slate-200 bg-white px-2 py-0.5 text-[11px] text-slate-700"
                    >
                      {t.name}: <strong>{t.rows}</strong>
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="mt-6 border-t border-slate-100 pt-4">
            <Button
              type="button"
              variant="outline"
              disabled={!parsedBackup || restoring}
              onClick={() => setConfirmOpen(true)}
              className="h-10 w-full rounded-xl border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 disabled:opacity-50"
            >
              <Upload className="mr-2 h-4 w-4" />
              Restore Database
            </Button>
          </div>
        </div>
      </div>

      {/* Ringkasan Tabel Database */}
      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Database className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-900">
              Status Tabel Database Saat Ini
            </h2>
          </div>
          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
            {summaries.length} tabel · {totalRows.toLocaleString("id-ID")} baris
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Nama Tabel</th>
                <th className="px-5 py-3 text-right">Jumlah Baris</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {summaries.map((t) => (
                <tr key={t.name} className="hover:bg-[#FFF8F5]">
                  <td className="px-5 py-3 font-mono text-xs font-medium text-slate-800">
                    {t.name}
                  </td>
                  <td className="px-5 py-3 text-right font-semibold text-slate-900 tabular-nums">
                    {t.rows.toLocaleString("id-ID")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Konfirmasi Restore */}
      <Modal
        open={confirmOpen}
        onClose={() => !restoring && setConfirmOpen(false)}
        title="Konfirmasi Restore Database"
        description="Tindakan ini akan menghapus seluruh data saat ini pada tabel yang ada di file backup dan menggantinya dengan data dari file backup."
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-800">
            Pastikan Anda sudah mengunduh backup terbaru sebelum melanjutkan
            proses restore.
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={restoring}
              onClick={() => setConfirmOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="button"
              disabled={restoring}
              onClick={handleConfirmRestore}
              className="bg-[#F95715] text-white hover:bg-[#e04b0e]"
            >
              {restoring ? "Memulihkan..." : "Ya, Restore Sekarang"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
