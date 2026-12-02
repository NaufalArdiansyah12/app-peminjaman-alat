"use client";

import { Download, FileSpreadsheet } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface ExportColumn<T> {
  header: string;
  accessor: (row: T) => string | number;
}

export function ExportButtons<T>({
  title,
  filename,
  columns,
  data,
}: {
  title: string;
  filename: string;
  columns: ExportColumn<T>[];
  data: T[];
}) {
  async function handleExportPdf() {
    const { jsPDF } = await import("jspdf");
    const autoTable = (await import("jspdf-autotable")).default;

    const doc = new jsPDF({ orientation: "landscape" });
    doc.setFontSize(14);
    doc.text(title, 14, 16);
    doc.setFontSize(9);
    doc.text(
      `Laboratorium RPL — SMK PGRI 2 Ponorogo | Dicetak: ${new Date().toLocaleString("id-ID")}`,
      14,
      22,
    );

    autoTable(doc, {
      startY: 28,
      head: [columns.map((c) => c.header)],
      body: data.map((row) => columns.map((c) => String(c.accessor(row)))),
      styles: { fontSize: 8 },
      headStyles: { fillColor: [30, 41, 59] },
    });

    doc.save(`${filename}.pdf`);
  }

  async function handleExportExcel() {
    const XLSX = await import("xlsx");
    const rows = data.map((row) => {
      const obj: Record<string, string | number> = {};
      for (const col of columns) {
        obj[col.header] = col.accessor(row);
      }
      return obj;
    });
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Laporan");
    XLSX.writeFile(workbook, `${filename}.xlsx`);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleExportPdf}
        disabled={data.length === 0}
      >
        <Download className="mr-2 h-4 w-4" />
        Unduh PDF
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleExportExcel}
        disabled={data.length === 0}
      >
        <FileSpreadsheet className="mr-2 h-4 w-4" />
        Unduh Excel (.xlsx)
      </Button>
    </div>
  );
}
