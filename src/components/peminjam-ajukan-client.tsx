"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ModernSelect } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import type { InventarisAlatItem } from "@/services/alat.service";

export function PeminjamAjukanClient({
  alatList,
  kuotaAktif,
  defaultIdAlat,
  formId,
  compact = false,
  onSubmitted,
}: {
  alatList: InventarisAlatItem[];
  kuotaAktif: number;
  defaultIdAlat?: number;
  formId?: string;
  compact?: boolean;
  onSubmitted?: () => void;
}) {
  const router = useRouter();
  const today = new Date().toISOString().slice(0, 10);
  const availableAlat = alatList.filter((a) => a.stokTersedia > 0);
  const kuotaPenuh = kuotaAktif >= 3;

  const [idAlat, setIdAlat] = useState<number>(
    defaultIdAlat || availableAlat[0]?.idAlat || 0,
  );
  const [jumlah, setJumlah] = useState(1);
  const [tglPinjam, setTglPinjam] = useState(today);
  const [tglKembaliRencana, setTglKembaliRencana] = useState(today);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (kuotaPenuh) return;
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/peminjaman", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idAlat,
          jumlah,
          tglPinjam,
          tglKembaliRencana,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(
          data?.error?.details?.[0]?.message ??
            data?.error?.message ??
            "Gagal mengajukan peminjaman.",
        );
        return;
      }
      if (onSubmitted) onSubmitted();
      else router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={cn("space-y-4", !compact && "mx-auto max-w-2xl space-y-6")}>
      {!compact && (
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
            Pengajuan Peminjaman
          </p>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            Ajukan Peminjaman
          </h2>
        </div>
      )}

      <p className="text-sm text-slate-500">
        Kuota peminjaman aktif Anda saat ini:{" "}
        <strong className="text-slate-800">{kuotaAktif} / 3</strong> transaksi.
      </p>

      {kuotaPenuh && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">Kuota Peminjaman Aktif Penuh (3/3)</p>
            <p>
              Anda sudah memiliki 3 transaksi peminjaman berstatus menunggu atau
              disetujui. Kembalikan alat terlebih dahulu sebelum mengajukan lagi.
            </p>
          </div>
        </div>
      )}

      <form id={formId} onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <Label>Pilih Alat</Label>
          <ModernSelect
            name="idAlat"
            value={String(idAlat)}
            onValueChange={(val) => setIdAlat(Number(val))}
            options={availableAlat.map((a) => ({
              value: String(a.idAlat),
              label: `${a.namaAlat} (${a.kodeAlat}) — Stok: ${a.stokTersedia}`,
            }))}
            placeholder="Pilih alat yang tersedia..."
          />
        </div>

        <div className="space-y-1.5">
          <Label>Jumlah Unit (Angka)</Label>
          <Input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            required
            disabled={kuotaPenuh}
            value={String(jumlah)}
            onChange={(e) => {
              const digits = e.target.value.replace(/\D/g, "");
              setJumlah(digits ? Math.max(1, Number(digits)) : 1);
            }}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Tanggal Pinjam</Label>
            <Input
              type="date"
              required
              disabled={kuotaPenuh}
              value={tglPinjam}
              onChange={(e) => setTglPinjam(e.target.value)}
            />
          </div>
          <div className="space-y-1.5">
            <Label>Tanggal Rencana Kembali</Label>
            <Input
              type="date"
              required
              disabled={kuotaPenuh}
              value={tglKembaliRencana}
              onChange={(e) => setTglKembaliRencana(e.target.value)}
            />
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4">
          <Button
            type="submit"
            className="h-10 rounded-xl bg-[#F95715] px-6 text-white hover:bg-[#e04b0e]"
            disabled={kuotaPenuh || loading || idAlat === 0}
          >
            {loading ? "Mengirim Pengajuan..." : "Ajukan Peminjaman"}
          </Button>
        </div>
      </form>
    </div>
  );
}
