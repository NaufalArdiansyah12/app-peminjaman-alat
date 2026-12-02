"use client";

import { useState } from "react";
import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import type { GrafikPeminjamanPoint } from "@/services/laporan.service";

type PeriodKey = "mingguan" | "bulanan" | "tahunan";

const PERIOD_LABELS: Record<PeriodKey, string> = {
  mingguan: "Mingguan (7 Hari)",
  bulanan: "Bulanan (30 Hari)",
  tahunan: "Tahunan (12 Bulan)",
};

export function DashboardLineChart({
  data,
}: {
  data: {
    mingguan: GrafikPeminjamanPoint[];
    bulanan: GrafikPeminjamanPoint[];
    tahunan: GrafikPeminjamanPoint[];
  };
}) {
  const [period, setPeriod] = useState<PeriodKey>("mingguan");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const series = data[period];
  const totalUnit = series.reduce((s, p) => s + p.unitDipinjam, 0);
  const totalTx = series.reduce((s, p) => s + p.jumlahTransaksi, 0);
  const maxVal = Math.max(4, ...series.map((p) => p.unitDipinjam));

  // SVG coordinate system
  const width = 680;
  const height = 240;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 34;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const points = series.map((p, i) => {
    const x =
      series.length === 1
        ? padLeft + chartW / 2
        : padLeft + (i / (series.length - 1)) * chartW;
    const y = padTop + chartH - (p.unitDipinjam / maxVal) * chartH;
    return { x, y, ...p };
  });

  // Smooth curve (Catmull-Rom -> cubic Bezier). Control points are clamped to
  // the plot area so the curve never overshoots above the top or below the axis.
  const clampY = (y: number) =>
    Math.min(padTop + chartH, Math.max(padTop, y));

  const linePath = (() => {
    if (points.length === 0) return "";
    if (points.length === 1) {
      const p = points[0];
      return `M ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    }

    const tension = 0.2;
    let d = `M ${points[0].x.toFixed(1)} ${points[0].y.toFixed(1)}`;

    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i - 1] ?? points[i];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] ?? p2;

      const c1x = p1.x + (p2.x - p0.x) * tension;
      const c1y = clampY(p1.y + (p2.y - p0.y) * tension);
      const c2x = p2.x - (p3.x - p1.x) * tension;
      const c2y = clampY(p2.y - (p3.y - p1.y) * tension);

      d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
    }

    return d;
  })();

  const areaPath =
    points.length > 0
      ? `${linePath} L ${points[points.length - 1].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padTop + chartH).toFixed(1)} Z`
      : "";

  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({
    value: Math.round(maxVal * ratio),
    y: padTop + chartH - ratio * chartH,
  }));

  // Show at most ~8 X-axis labels cleanly
  const step = Math.max(1, Math.ceil(points.length / 8));

  const hovered = hoverIdx !== null ? points[hoverIdx] : null;

  return (
    <div className="rounded-xl border border-slate-200/80 bg-white p-5">
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-[#F95715]">
            <TrendingUp className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Grafik Alat yang Dipinjam
            </h2>
            <p className="text-xs text-slate-500">
              Total{" "}
              <strong className="text-slate-800">{totalUnit} unit</strong> dalam{" "}
              <strong className="text-slate-800">{totalTx} transaksi</strong> (
              {PERIOD_LABELS[period]})
            </p>
          </div>
        </div>

        {/* Filter Mingguan / Bulanan / Tahunan */}
        <div className="inline-flex rounded-full border border-slate-200 bg-slate-50 p-1">
          {(["mingguan", "bulanan", "tahunan"] as PeriodKey[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setPeriod(key);
                setHoverIdx(null);
              }}
              className={cn(
                "rounded-full px-3 py-1 text-xs font-medium capitalize transition-colors",
                period === key
                  ? "bg-[#F95715] text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900",
              )}
            >
              {key}
            </button>
          ))}
        </div>
      </div>

      {/* SVG Line Chart */}
      <div className="relative w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          className="h-60 w-full min-w-[480px] select-none"
          onMouseLeave={() => setHoverIdx(null)}
        >
          <defs>
            <linearGradient id="rplAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F95715" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#F95715" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {/* Grid lines + Y labels */}
          {yTicks.map((tick, idx) => (
            <g key={idx}>
              <line
                x1={padLeft}
                y1={tick.y}
                x2={width - padRight}
                y2={tick.y}
                stroke="#E2E8F0"
                strokeDasharray="3 3"
              />
              <text
                x={padLeft - 8}
                y={tick.y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px]"
              >
                {tick.value}
              </text>
            </g>
          ))}

          {/* Area & Line */}
          {areaPath && <path d={areaPath} fill="url(#rplAreaGrad)" />}
          {linePath && (
            <path
              d={linePath}
              fill="none"
              stroke="#F95715"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}

          {/* Hover vertical guide */}
          {hovered && (
            <line
              x1={hovered.x}
              y1={padTop}
              x2={hovered.x}
              y2={padTop + chartH}
              stroke="#F95715"
              strokeOpacity="0.35"
              strokeDasharray="4 3"
            />
          )}

          {/* Data points & X labels */}
          {points.map((pt, i) => {
            const isHovered = hoverIdx === i;
            const showLabel = i % step === 0 || i === points.length - 1;
            return (
              <g key={i}>
                {showLabel && (
                  <text
                    x={pt.x}
                    y={height - 10}
                    textAnchor="middle"
                    className="fill-slate-400 text-[10px]"
                  >
                    {pt.label}
                  </text>
                )}
                <circle
                  cx={pt.x}
                  cy={pt.y}
                  r={isHovered ? 5.5 : 3.5}
                  className={
                    isHovered
                      ? "fill-[#F95715] stroke-white"
                      : "fill-white stroke-[#F95715]"
                  }
                  strokeWidth={2}
                />
                {/* Invisible wider hit target for smooth hover */}
                <rect
                  x={pt.x - chartW / Math.max(1, points.length) / 2}
                  y={padTop}
                  width={chartW / Math.max(1, points.length)}
                  height={chartH}
                  fill="transparent"
                  onMouseEnter={() => setHoverIdx(i)}
                />
              </g>
            );
          })}
        </svg>

        {/* Tooltip */}
        {hovered && (
          <div className="pointer-events-none absolute top-2 right-3 rounded-lg border border-slate-200 bg-white/95 px-3 py-2 text-xs shadow-sm backdrop-blur-xs">
            <p className="font-semibold text-slate-900">{hovered.label}</p>
            <p className="text-[#EA580C]">
              Unit dipinjam: <strong>{hovered.unitDipinjam}</strong>
            </p>
            <p className="text-slate-500">
              Transaksi: {hovered.jumlahTransaksi}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
