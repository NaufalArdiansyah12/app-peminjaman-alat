import { cn } from "@/lib/utils";

const BADGE_STYLES: Record<string, string> = {
  menunggu: "bg-amber-50 text-amber-700 border-amber-200/80",
  disetujui: "bg-blue-50 text-blue-700 border-blue-200/80",
  ditolak: "bg-rose-50 text-rose-700 border-rose-200/80",
  dikembalikan: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  baik: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  "rusak ringan": "bg-amber-50 text-amber-700 border-amber-200/80",
  "rusak berat": "bg-rose-50 text-rose-700 border-rose-200/80",
  aktif: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  nonaktif: "bg-slate-100 text-slate-600 border-slate-200",
  tidak_ada: "bg-slate-50 text-slate-500 border-slate-200",
  belum_lunas: "bg-rose-50 text-rose-700 border-rose-200/80",
  lunas: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
};

const BADGE_LABELS: Record<string, string> = {
  menunggu: "Menunggu",
  disetujui: "Dipinjam",
  ditolak: "Ditolak",
  dikembalikan: "Dikembalikan",
  baik: "Baik",
  "rusak ringan": "Rusak Ringan",
  "rusak berat": "Rusak Berat",
  aktif: "Aktif",
  nonaktif: "Nonaktif",
  tidak_ada: "Tidak Ada",
  belum_lunas: "Belum Lunas",
  lunas: "Lunas",
};

export function StatusBadge({
  value,
  className,
}: {
  value: string;
  className?: string;
}) {
  const style =
    BADGE_STYLES[value] ?? "bg-slate-100 text-slate-700 border-slate-200";
  const label = BADGE_LABELS[value] ?? value;

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap",
        style,
        className,
      )}
    >
      {label}
    </span>
  );
}
