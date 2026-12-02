import { LaporanClient } from "@/components/laporan-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ModernSelect } from "@/components/ui/select";
import { requireRole } from "@/lib/session";
import { listInventarisAlat } from "@/services/alat.service";
import { getLaporanPeminjaman } from "@/services/laporan.service";

export default async function AdminLaporanPage({
  searchParams,
}: {
  searchParams: Promise<{ startDate?: string; endDate?: string; status?: string }>;
}) {
  await requireRole(["admin"]);
  const sp = await searchParams;
  const [laporan, inventaris] = await Promise.all([
    getLaporanPeminjaman({
      startDate: sp.startDate,
      endDate: sp.endDate,
      status: sp.status,
    }),
    listInventarisAlat(),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
          Laporan & Ekspor
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Laporan & Ekspor
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Unduh laporan peminjaman dan inventaris aset dalam format PDF atau Excel (.xlsx).
        </p>
      </div>

      <form className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="space-y-1.5">
          <Label>Dari Tanggal Pinjam</Label>
          <Input type="date" name="startDate" defaultValue={sp.startDate ?? ""} />
        </div>
        <div className="space-y-1.5">
          <Label>Sampai Tanggal</Label>
          <Input type="date" name="endDate" defaultValue={sp.endDate ?? ""} />
        </div>
        <div className="min-w-[180px] space-y-1.5">
          <Label>Status</Label>
          <ModernSelect
            name="status"
            defaultValue={sp.status ?? ""}
            options={[
              { value: "", label: "Semua Status" },
              { value: "menunggu", label: "Menunggu" },
              { value: "disetujui", label: "Disetujui" },
              { value: "ditolak", label: "Ditolak" },
              { value: "dikembalikan", label: "Dikembalikan" },
            ]}
          />
        </div>
        <Button
          type="submit"
          className="h-10 rounded-xl bg-[#F95715] px-5 text-white hover:bg-[#e04b0e]"
        >
          Terapkan Filter
        </Button>
      </form>

      <LaporanClient laporan={laporan} inventaris={inventaris} showInventaris />
    </div>
  );
}
