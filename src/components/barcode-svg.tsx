"use client";

import { useEffect, useRef } from "react";
import JsBarcode from "jsbarcode";

export function BarcodeSvg({
  value,
  height = 36,
  width = 1.4,
  displayValue = true,
  fontSize = 11,
  className,
}: {
  value: string;
  height?: number;
  width?: number;
  displayValue?: boolean;
  fontSize?: number;
  className?: string;
}) {
  const svgRef = useRef<SVGSVGElement | null>(null);
  const cleanValue = value.trim();

  useEffect(() => {
    if (!svgRef.current || !cleanValue) return;
    try {
      JsBarcode(svgRef.current, cleanValue, {
        format: "CODE128",
        lineColor: "#0f172a",
        background: "transparent",
        width,
        height,
        displayValue,
        fontSize,
        margin: 2,
      });
    } catch {
      // Ignore transient invalid characters while typing
    }
  }, [cleanValue, height, width, displayValue, fontSize]);

  if (!cleanValue) {
    return (
      <span className="text-xs text-slate-400">
        Isi kode atau barcode untuk pratinjau
      </span>
    );
  }

  return <svg ref={svgRef} className={className} />;
}
