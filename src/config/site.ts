export const siteConfig = {
  id: "sterida-inv",
  name: "Peminjaman Alat Sterida",
  fullName: "Aplikasi Peminjaman Alat Sterida",
  institution: "SMK PGRI 2 Ponorogo",
  description:
    "Sistem terintegrasi inventaris, peminjaman, pengembalian, dan denda peralatan Sterida.",
  homePath: "/login",
  // Feature flags: panel Petugas & Peminjam aktif
  enablePetugasPanel: true,
  enablePeminjamPanel: true,
} as const;
