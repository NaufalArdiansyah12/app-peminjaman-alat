import { Boxes, Search } from "lucide-react";
import { PeminjamBuatPengajuanButton } from "@/components/peminjam-buat-pengajuan-button";
import { PeminjamPengajuanModal } from "@/components/peminjam-pengajuan-modal";
import { PeminjamPilihAlatButton } from "@/components/peminjam-pilih-alat-button";
import { StatusBadge } from "@/components/status-badge";
import { TablePagination } from "@/components/table-pagination";
import { paginate } from "@/lib/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ModernSelect } from "@/components/ui/select";
import { requireRole } from "@/lib/session";
import { listInventarisAlat } from "@/services/alat.service";
import { listKategori } from "@/services/kategori.service";
import { getKuotaPinjamAktif } from "@/services/peminjaman.service";

export default async function PeminjamKatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; kategori?: string; page?: string }>;
}) {
  const session = await requireRole(["peminjam"]);
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().toLowerCase();
  const katId = sp.kategori ? Number(sp.kategori) : 0;
  const page = Math.max(1, Number(sp.page) || 1);

  const [allAlat, kategoriList, kuotaAktif] = await Promise.all([
    listInventarisAlat(),
    listKategori(),
    getKuotaPinjamAktif(session.user.idUser),
  ]);

  const filtered = allAlat.filter((a) => {
    const matchQ =
      !q ||
      a.namaAlat.toLowerCase().includes(q) ||
      a.kodeAlat.toLowerCase().includes(q);
    const matchKat = !katId || a.idKategori === katId;
    return matchQ && matchKat;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="mb-1 text-[11px] font-semibold tracking-[0.14em] text-[#EA580C] uppercase">
            Katalog Peralatan
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Katalog Alat Sterida
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Daftar peralatan praktik yang tersedia untuk dipinjam.
          </p>
        </div>
        <PeminjamBuatPengajuanButton />
      </div>

      <form className="flex flex-wrap items-end gap-3 rounded-xl border border-slate-200/80 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="min-w-[200px] flex-1 space-y-1.5">
          <Label>Cari Alat</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
            <Input
              name="q"
              className="pl-9"
              placeholder="Nama atau kode alat..."
              defaultValue={sp.q ?? ""}
            />
          </div>
        </div>
        <div className="min-w-[190px] space-y-1.5">
          <Label>Kategori</Label>
          <ModernSelect
            name="kategori"
            defaultValue={sp.kategori ?? ""}
            options={[
              { value: "", label: "Semua Kategori" },
              ...kategoriList.map((k) => ({
                value: String(k.idKategori),
                label: k.namaKategori,
              })),
            ]}
          />
        </div>
        <Button
          type="submit"
          className="h-10 rounded-xl bg-[#F95715] px-5 text-white hover:bg-[#e04b0e]"
        >
          Filter
        </Button>
      </form>

      <div className="overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold text-slate-900">
              Daftar Alat Tersedia
            </h2>
            <span className="inline-flex min-w-6 items-center justify-center rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600">
              {filtered.length}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Boxes className="h-4 w-4 text-slate-400" />
            Kuota aktif: {kuotaAktif} / 3 transaksi
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200/80 bg-slate-50/80 text-center text-[11px] font-semibold tracking-wider text-slate-500 uppercase">
              <tr>
                <th className="px-5 py-3">Kode</th>
                <th className="px-4 py-3">Foto</th>
                <th className="px-4 py-3">Nama Alat</th>
                <th className="px-4 py-3">Kategori</th>
                <th className="px-4 py-3">Kondisi</th>
                <th className="px-4 py-3">Stok</th>
                <th className="px-5 py-3">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center">
                    <p className="text-sm font-semibold text-slate-800">
                      Alat tidak ditemukan
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Coba ubah kata kunci atau filter kategori.
                    </p>
                  </td>
                </tr>
              ) : (
                paginate(filtered, page).items.map((a) => (
                  <tr
                    key={a.idAlat}
                    className="transition-colors hover:bg-[#FFF8F5]"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs text-slate-500">
                      {a.kodeAlat}
                    </td>
                    <td className="px-4 py-3.5">
                      {a.gambar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={a.gambar}
                          alt={a.namaAlat}
                          className="h-12 w-12 rounded-lg border border-slate-200 object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-[10px] text-slate-400">
                          No img
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-slate-900">
                      {a.namaAlat}
                    </td>
                    <td className="px-4 py-3.5 text-slate-600">
                      {a.namaKategori}
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge value={a.kondisi} />
                    </td>
                    <td className="px-4 py-3.5 font-semibold">
                      <span
                        className={
                          a.stokTersedia > 0 ? "text-emerald-700" : "text-rose-600"
                        }
                      >
                        {a.stokTersedia}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {a.stokTersedia > 0 ? (
                        <PeminjamPilihAlatButton idAlat={a.idAlat} />
                      ) : (
                        <Button size="sm" disabled variant="outline">
                          Habis
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <TablePagination page={page} totalItems={filtered.length} />
        <div className="border-t border-slate-100 bg-slate-50/40 px-5 py-3 text-xs text-slate-500">
          Menampilkan {filtered.length} dari {allAlat.length} alat
        </div>
      </div>

      <PeminjamPengajuanModal alatList={allAlat} kuotaAktif={kuotaAktif} />
    </div>
  );
}
