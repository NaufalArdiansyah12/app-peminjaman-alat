import "server-only";
import { sql } from "drizzle-orm";
import { db } from "@/db";

export interface LaporanPeminjamanItem {
  idPeminjaman: number;
  peminjam: string;
  namaAlat: string;
  namaKategori: string;
  jumlah: number;
  tglPinjam: string;
  tglKembaliRencana: string;
  tglKembali: string | null;
  kondisiKembali: string | null;
  hariTerlambat: number;
  denda: number;
  statusDenda: string | null;
  status: string;
}

export interface LogAktivitasItem {
  idLog: number;
  idUser: number | null;
  namaUser: string | null;
  roleUser: string | null;
  aktivitas: string;
  keterangan: string | null;
  waktu: string;
}

export async function getLaporanPeminjaman(filters?: {
  startDate?: string;
  endDate?: string;
  status?: string;
}): Promise<LaporanPeminjamanItem[]> {
  const conditions = [sql`1 = 1`];
  if (filters?.startDate) {
    conditions.push(sql`v.tgl_pinjam >= ${filters.startDate}`);
  }
  if (filters?.endDate) {
    conditions.push(sql`v.tgl_pinjam <= ${filters.endDate}`);
  }
  if (
    filters?.status &&
    ["menunggu", "disetujui", "ditolak", "dikembalikan"].includes(
      filters.status,
    )
  ) {
    conditions.push(sql`v.status = ${filters.status}`);
  }
  const whereClause = sql.join(conditions, sql` AND `);

  const [rows] = await db.execute(sql`
    SELECT
      v.id_peminjaman AS idPeminjaman,
      v.peminjam AS peminjam,
      v.nama_alat AS namaAlat,
      v.nama_kategori AS namaKategori,
      v.jumlah AS jumlah,
      DATE_FORMAT(v.tgl_pinjam, '%Y-%m-%d') AS tglPinjam,
      DATE_FORMAT(v.tgl_kembali_rencana, '%Y-%m-%d') AS tglKembaliRencana,
      DATE_FORMAT(v.tgl_kembali, '%Y-%m-%d') AS tglKembali,
      pg.kondisi_kembali AS kondisiKembali,
      COALESCE(pg.hari_terlambat, 0) AS hariTerlambat,
      CAST(v.denda AS DECIMAL(10,2)) AS denda,
      pg.status_denda AS statusDenda,
      v.status AS status
    FROM v_laporan_peminjaman v
    LEFT JOIN pengembalian pg ON pg.id_peminjaman = v.id_peminjaman
    WHERE ${whereClause}
    ORDER BY v.id_peminjaman DESC
  `);

  return (rows as unknown as LaporanPeminjamanItem[]).map((r) => ({
    ...r,
    jumlah: Number(r.jumlah),
    hariTerlambat: Number(r.hariTerlambat),
    denda: Number(r.denda),
  }));
}

export async function listLogAktivitas(filters?: {
  q?: string;
  startDate?: string;
  endDate?: string;
  limit?: number;
}): Promise<LogAktivitasItem[]> {
  const conditions = [sql`1 = 1`];
  if (filters?.q && filters.q.trim()) {
    const pattern = `%${filters.q.trim()}%`;
    conditions.push(
      sql`(l.aktivitas LIKE ${pattern} OR l.keterangan LIKE ${pattern} OR u.nama_lengkap LIKE ${pattern})`,
    );
  }
  if (filters?.startDate) {
    conditions.push(sql`DATE(l.waktu) >= ${filters.startDate}`);
  }
  if (filters?.endDate) {
    conditions.push(sql`DATE(l.waktu) <= ${filters.endDate}`);
  }
  const whereClause = sql.join(conditions, sql` AND `);
  const limitVal = filters?.limit ?? 100;

  const [rows] = await db.execute(sql`
    SELECT
      l.id_log AS idLog,
      l.id_user AS idUser,
      u.nama_lengkap AS namaUser,
      u.role AS roleUser,
      l.aktivitas AS aktivitas,
      l.keterangan AS keterangan,
      DATE_FORMAT(l.waktu, '%Y-%m-%d %H:%i:%s') AS waktu
    FROM log_aktivitas l
    LEFT JOIN users u ON u.id_user = l.id_user
    WHERE ${whereClause}
    ORDER BY l.id_log DESC
    LIMIT ${limitVal}
  `);

  return rows as unknown as LogAktivitasItem[];
}

export interface GrafikPeminjamanPoint {
  label: string;
  unitDipinjam: number;
  jumlahTransaksi: number;
}

function buildDailySeries(
  days: number,
  rows: Array<{ tanggal: string; unitDipinjam: number; jumlahTransaksi: number }>,
): GrafikPeminjamanPoint[] {
  const map = new Map(rows.map((r) => [r.tanggal, r]));
  const result: GrafikPeminjamanPoint[] = [];
  const formatter = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "short",
  });

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const found = map.get(key);
    result.push({
      label: formatter.format(d),
      unitDipinjam: Number(found?.unitDipinjam ?? 0),
      jumlahTransaksi: Number(found?.jumlahTransaksi ?? 0),
    });
  }
  return result;
}

function buildMonthlySeries(
  months: number,
  rows: Array<{ bulan: string; unitDipinjam: number; jumlahTransaksi: number }>,
): GrafikPeminjamanPoint[] {
  const map = new Map(rows.map((r) => [r.bulan, r]));
  const result: GrafikPeminjamanPoint[] = [];
  const formatter = new Intl.DateTimeFormat("id-ID", {
    month: "short",
    year: "2-digit",
  });

  const now = new Date();
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    const key = `${yyyy}-${mm}`;
    const found = map.get(key);
    result.push({
      label: formatter.format(d),
      unitDipinjam: Number(found?.unitDipinjam ?? 0),
      jumlahTransaksi: Number(found?.jumlahTransaksi ?? 0),
    });
  }
  return result;
}

export async function getAdminDashboardStats() {
  const [invRows] = await db.execute(sql`
    SELECT
      COALESCE(SUM(total_aset), 0) AS totalAset,
      COALESCE(SUM(sedang_dipinjam), 0) AS sedangDipinjam,
      COALESCE(SUM(stok_tersedia), 0) AS stokTersedia,
      COUNT(*) AS totalJenisAlat,
      SUM(CASE WHEN kondisi <> 'baik' THEN 1 ELSE 0 END) AS alatRusak
    FROM v_inventaris_alat
  `);
  const [katRows] = await db.execute(sql`
    SELECT COUNT(*) AS totalKategori FROM kategori
  `);
  const [userRows] = await db.execute(sql`
    SELECT
      COUNT(*) AS totalPengguna,
      SUM(CASE WHEN status = 'aktif' THEN 1 ELSE 0 END) AS penggunaAktif
    FROM users
  `);
  const [pinjamRows] = await db.execute(sql`
    SELECT
      COUNT(*) AS totalTransaksi,
      SUM(CASE WHEN status = 'menunggu' THEN 1 ELSE 0 END) AS pengajuanMenunggu,
      SUM(CASE WHEN status = 'dikembalikan' THEN 1 ELSE 0 END) AS totalDikembalikan,
      SUM(CASE WHEN status = 'ditolak' THEN 1 ELSE 0 END) AS totalDitolak,
      SUM(CASE WHEN status = 'disetujui' AND tgl_kembali_rencana < CURDATE() THEN 1 ELSE 0 END) AS terlambatAktif
    FROM peminjaman
  `);
  const [dendaRows] = await db.execute(sql`
    SELECT
      COALESCE(SUM(denda), 0) AS totalDenda,
      COALESCE(SUM(CASE WHEN status_denda = 'belum_lunas' THEN denda ELSE 0 END), 0) AS dendaBelumLunas
    FROM pengembalian
  `);
  const [dailyRows] = await db.execute(sql`
    SELECT
      DATE_FORMAT(tgl_pinjam, '%Y-%m-%d') AS tanggal,
      COALESCE(SUM(jumlah), 0) AS unitDipinjam,
      COUNT(*) AS jumlahTransaksi
    FROM peminjaman
    WHERE tgl_pinjam >= DATE_SUB(CURDATE(), INTERVAL 29 DAY)
      AND status IN ('disetujui', 'dikembalikan')
    GROUP BY DATE_FORMAT(tgl_pinjam, '%Y-%m-%d')
    ORDER BY tanggal ASC
  `);
  const [monthlyRows] = await db.execute(sql`
    SELECT
      DATE_FORMAT(tgl_pinjam, '%Y-%m') AS bulan,
      COALESCE(SUM(jumlah), 0) AS unitDipinjam,
      COUNT(*) AS jumlahTransaksi
    FROM peminjaman
    WHERE tgl_pinjam >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 11 MONTH)
      AND status IN ('disetujui', 'dikembalikan')
    GROUP BY DATE_FORMAT(tgl_pinjam, '%Y-%m')
    ORDER BY bulan ASC
  `);
  const [topAlatRows] = await db.execute(sql`
    SELECT
      a.nama_alat AS namaAlat,
      a.kode_alat AS kodeAlat,
      COALESCE(SUM(p.jumlah), 0) AS totalUnit,
      COUNT(p.id_peminjaman) AS totalTransaksi
    FROM peminjaman p
    JOIN alat a ON a.id_alat = p.id_alat
    WHERE p.status IN ('disetujui', 'dikembalikan')
    GROUP BY a.id_alat, a.nama_alat, a.kode_alat
    ORDER BY totalUnit DESC
    LIMIT 5
  `);

  const inv = (invRows as unknown as Array<Record<string, unknown>>)[0] ?? {};
  const kat = (katRows as unknown as Array<Record<string, unknown>>)[0] ?? {};
  const usr = (userRows as unknown as Array<Record<string, unknown>>)[0] ?? {};
  const pj = (pinjamRows as unknown as Array<Record<string, unknown>>)[0] ?? {};
  const dn = (dendaRows as unknown as Array<Record<string, unknown>>)[0] ?? {};

  const parsedDaily = (
    dailyRows as unknown as Array<{
      tanggal: string;
      unitDipinjam: number;
      jumlahTransaksi: number;
    }>
  ).map((r) => ({
    tanggal: r.tanggal,
    unitDipinjam: Number(r.unitDipinjam),
    jumlahTransaksi: Number(r.jumlahTransaksi),
  }));

  const parsedMonthly = (
    monthlyRows as unknown as Array<{
      bulan: string;
      unitDipinjam: number;
      jumlahTransaksi: number;
    }>
  ).map((r) => ({
    bulan: r.bulan,
    unitDipinjam: Number(r.unitDipinjam),
    jumlahTransaksi: Number(r.jumlahTransaksi),
  }));

  return {
    totalAset: Number(inv.totalAset ?? 0),
    sedangDipinjam: Number(inv.sedangDipinjam ?? 0),
    stokTersedia: Number(inv.stokTersedia ?? 0),
    totalJenisAlat: Number(inv.totalJenisAlat ?? 0),
    alatRusak: Number(inv.alatRusak ?? 0),
    totalKategori: Number(kat.totalKategori ?? 0),
    totalPengguna: Number(usr.totalPengguna ?? 0),
    penggunaAktif: Number(usr.penggunaAktif ?? 0),
    totalTransaksi: Number(pj.totalTransaksi ?? 0),
    pengajuanMenunggu: Number(pj.pengajuanMenunggu ?? 0),
    totalDikembalikan: Number(pj.totalDikembalikan ?? 0),
    totalDitolak: Number(pj.totalDitolak ?? 0),
    terlambatAktif: Number(pj.terlambatAktif ?? 0),
    totalDenda: Number(dn.totalDenda ?? 0),
    dendaBelumLunas: Number(dn.dendaBelumLunas ?? 0),
    grafikAlatDipinjam: {
      mingguan: buildDailySeries(7, parsedDaily),
      bulanan: buildDailySeries(30, parsedDaily),
      tahunan: buildMonthlySeries(12, parsedMonthly),
    },
    topAlatDipinjam: (
      topAlatRows as unknown as Array<{
        namaAlat: string;
        kodeAlat: string;
        totalUnit: number;
        totalTransaksi: number;
      }>
    ).map((r) => ({
      namaAlat: r.namaAlat,
      kodeAlat: r.kodeAlat,
      totalUnit: Number(r.totalUnit),
      totalTransaksi: Number(r.totalTransaksi),
    })),
  };
}

export async function getPetugasDashboardStats() {
  const [counts] = await db.execute(sql`
    SELECT
      SUM(CASE WHEN status = 'menunggu' THEN 1 ELSE 0 END) AS menunggu,
      SUM(CASE WHEN status = 'disetujui' THEN 1 ELSE 0 END) AS dipinjam,
      SUM(CASE WHEN status = 'disetujui' AND tgl_kembali_rencana = CURDATE() THEN 1 ELSE 0 END) AS jatuhTempoHariIni,
      SUM(CASE WHEN status = 'disetujui' AND tgl_kembali_rencana < CURDATE() THEN 1 ELSE 0 END) AS terlambat
    FROM peminjaman
  `);
  const c = (counts as unknown as Array<Record<string, unknown>>)[0] ?? {};
  return {
    menunggu: Number(c.menunggu ?? 0),
    dipinjam: Number(c.dipinjam ?? 0),
    jatuhTempoHariIni: Number(c.jatuhTempoHariIni ?? 0),
    terlambat: Number(c.terlambat ?? 0),
  };
}
