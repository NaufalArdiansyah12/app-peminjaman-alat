import { Search } from "lucide-react";
import { BarcodeSvg } from "@/components/barcode-svg";
import { StatusBadge } from "@/components/status-badge";
import { TablePagination } from "@/components/table-pagination";
import { paginate } from "@/lib/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requireRole } from "@/lib/session";
import { listInventarisAlat } from "@/services/alat.service";

export default async function PetugasInventarisPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  await requireRole(["petugas"]);
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().toLowerCase();
  const page = Math.max(1, Number(sp.page) || 1);
  const all = await listInventarisAlat();
  const filtered = q
    ? all.filter(
        (a) =>
          a.namaAlat.toLowerCase().includes(q) ||
          a.kodeAlat.toLowerCase().includes(q) ||
          (a.barcode ?? "").toLowerCase().includes(q),
      )
    : all;

  return (
    <div className="space-y-6">
      <div>
        <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
          Stok & Katalog
        </p>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Cek Stok & Katalog Alat
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Tampilan read-only inventaris untuk verifikasi fisik dan ketersediaan alat.
        </p>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Daftar Inventaris Alat
            </h2>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {filtered.length}
            </span>
          </div>
          <form className="flex w-full gap-2 sm:w-80">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
              <Input
                name="q"
                className="bg-white pl-9"
                placeholder="Cari nama, kode, barcode..."
                defaultValue={sp.q ?? ""}
              />
            </div>
            <Button
              type="submit"
              className="h-10 rounded-xl bg-[#F95715] px-4 text-white hover:bg-[#e04b0e]"
            >
              Cari
            </Button>
          </form>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Kode / Barcode</th>
                <th className="px-4 py-3">Gambar</th>
                <th className="px-4 py-3">Nama Alat</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3 text-center">Kondisi</th>
                <th className="px-4 py-3 text-center">Tersedia</th>
                <th className="px-4 py-3 text-center">Dipinjam</th>
                <th className="px-5 py-3 text-center">Total Aset</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginate(filtered, page).items.map((a) => (
                <tr
                  key={a.idAlat}
                  className="transition-colors hover:bg-[#FFF8F5]"
                >
                  <td className="px-5 py-3.5">
                    <div className="mb-1 font-mono text-xs font-semibold text-slate-800">
                      {a.kodeAlat}
                    </div>
                    <BarcodeSvg
                      value={a.barcode || a.kodeAlat}
                      height={22}
                      width={1.1}
                      fontSize={9}
                    />
                  </td>
                  <td className="px-4 py-3.5 align-middle">
                    {a.gambar ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={a.gambar}
                        alt={a.namaAlat}
                        className="h-12 w-12 rounded-lg border border-slate-200 object-cover shadow-xs"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-[10px] font-medium text-slate-400">
                        No img
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-3.5 align-middle font-medium text-slate-900">
                    {a.namaAlat}
                  </td>
                  <td className="px-4 py-3.5 align-middle text-slate-600">
                    {a.namaKategori}
                  </td>
                  <td className="px-4 py-3.5 text-center align-middle">
                    <StatusBadge value={a.kondisi} />
                  </td>
                  <td className="px-4 py-3.5 text-center align-middle font-semibold text-slate-900 tabular-nums">
                    {a.stokTersedia}
                  </td>
                  <td className="px-4 py-3.5 text-center align-middle font-medium text-blue-600 tabular-nums">
                    {a.sedangDipinjam}
                  </td>
                  <td className="px-5 py-3.5 text-center align-middle font-semibold text-slate-900 tabular-nums">
                    {a.totalAset}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <TablePagination page={page} totalItems={filtered.length} />
        <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3 text-xs text-slate-500">
          Menampilkan {filtered.length} dari {all.length} alat
        </div>
      </div>
    </div>
  );
}
