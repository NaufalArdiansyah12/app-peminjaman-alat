# Product Requirements Document (PRD)
## Aplikasi Peminjaman Alat dan Barang Laboratorium RPL

### Metadata

| Metadata | Keterangan |
| :--- | :--- |
| **Nama Produk** | Aplikasi Peminjaman Alat dan Barang (RPL-INV) |
| **Target Institusi** | Laboratorium Rekayasa Perangkat Lunak (RPL) — SMK PGRI 2 Ponorogo |
| **Nama Database** | `db_peminjaman_alat` (MySQL / MariaDB, Engine `InnoDB`, `utf8mb4_general_ci`) |
| **Metode Autentikasi** | Email & Password (Hash SHA-256 / bcrypt) |
| **Versi Dokumen** | 1.1 (Pembaruan Login Email & Pemetaan Halaman per Role) |

---

## 1. Ringkasan & Tujuan Produk

Laboratorium RPL membutuhkan sistem terintegrasi untuk mengelola inventaris peralatan praktik serta mencatat siklus peminjaman dan pengembalian secara akurat. Aplikasi ini menggantikan pencatatan manual agar ketersediaan stok terpantau secara *real-time*, perhitungan denda keterlambatan berjalan otomatis, transaksi pengurangan stok aman dari bentrokan data (*race condition*), dan setiap perubahan status tercatat pada *audit trail*.

---

## 2. Peran Pengguna & Hak Akses (RBAC)

Sistem membagi akses ke dalam tiga level pengguna (*role*) berdasarkan tabel `users`:

### Admin (`admin`)
- Mengelola seluruh akun pengguna (tambah, ubah, reset password, aktif/nonaktifkan status akun).
- Mengelola master data kategori dan inventaris alat beserta barcode uniknya.
- Memantau seluruh transaksi peminjaman, pengembalian, rekap denda, laporan aset, dan log aktivitas sistem.

### Petugas (`petugas`)
- Memverifikasi antrean pengajuan peminjaman (menyetujui atau menolak disertai catatan alasan).
- Memproses pengembalian alat, mencatat kondisi fisik alat saat kembali, dan memverifikasi denda keterlambatan.
- Memantau peminjaman yang melewati tanggal rencana kembali (*overdue*) serta ketersediaan stok alat.

### Peminjam (`peminjam`)
- Menjelajahi katalog alat yang tersedia beserta informasi kategori, kondisi, dan stok.
- Mengajukan peminjaman alat selama kuota peminjaman aktif belum mencapai batas maksimal (3 transaksi).
- Memantau status pengajuan, pengingat jatuh tempo, catatan penolakan, serta riwayat pengembalian dan denda pribadi.

---

## 3. Aturan Bisnis (Business Rules)

1. **Autentikasi Berbasis Email (Tanpa Registrasi Publik):** Pengguna masuk menggunakan kombinasi `email` dan `password`. Akun pengguna (termasuk akun `peminjam`) hanya dapat dibuat oleh **Admin** melalui menu Manajemen Pengguna (tidak ada halaman registrasi publik). Hanya pengguna dengan `status = 'aktif'` yang diizinkan masuk; akun nonaktif otomatis ditolak.
2. **Alur Status Peminjaman:** Pengajuan baru berstatus `menunggu`. Petugas dapat mengubahnya menjadi `disetujui` (sedang dipinjam) atau `ditolak`. Setelah dikembalikan, status berubah menjadi `dikembalikan`.
3. **Manajemen Stok & Notifikasi Barang Rusak:** Stok pada tabel `alat` berkurang saat peminjaman disetujui dan bertambah kembali otomatis seperti semula saat data pengembalian disimpan (termasuk jika dikembalikan dalam kondisi rusak). Apabila `kondisi_kembali` tercatat `rusak ringan` atau `rusak berat`, sistem menampilkan **notifikasi khusus pada Dashboard Admin** agar Admin dapat menindaklanjuti kondisi inventaris.
4. **Proteksi Stok Negatif:** Nilai `stok` pada tabel `alat` tidak boleh kurang dari `0` dalam kondisi apa pun.
5. **Batas Peminjaman Aktif:** Satu peminjam maksimal memiliki **3 transaksi peminjaman aktif** (dihitung dari jumlah baris/transaksi dengan status `menunggu` dan `disetujui`, bukan total unit alat). Pengajuan ke-4 ditolak otomatis oleh sistem.
6. **Denda Keterlambatan & Status Pelunasan:** Rp2.000 per hari per unit alat, dihitung dari selisih `tgl_kembali` terhadap `tgl_kembali_rencana`. Pengembalian tepat waktu atau lebih awal bernilai denda `0`. Setiap transaksi pengembalian yang memiliki denda (`denda > 0`) memiliki **status pelunasan** (`belum_lunas` / `lunas`) yang dapat diverifikasi dan dilunasi oleh Petugas/Admin.
7. **Validasi Input Transaksi:** Jumlah alat yang dipinjam wajib lebih dari 0 (`jumlah > 0`), dan `tgl_kembali_rencana >= tgl_pinjam`.
8. **Audit Log Otomatis:** Setiap pengajuan peminjaman baru dan perubahan status peminjaman tercatat otomatis pada tabel `log_aktivitas`.
9. **Auto-Barcode Inventaris:** Jika kolom `barcode` kosong atau `NULL` saat menambah alat baru, sistem otomatis mengisinya dengan nilai `kode_alat`.

---

## 4. Arsitektur Halaman & Pemetaan Hak Akses

### 4.1 Halaman Umum & Autentikasi

| Route | Nama Halaman | Akses | Fungsi Utama |
| :--- | :--- | :--- | :--- |
| `/login` | Login Sistem | Publik (Guest) | Form masuk menggunakan Email dan Password, validasi status akun aktif, dan redirect otomatis ke dashboard sesuai role. |
| `/profil` | Profil & Keamanan | Semua Role (Login) | Melihat informasi akun (`nama_lengkap`, `email`, `no_telp`, `role`), memperbarui nomor telepon, dan mengganti password. |

### 4.2 Halaman Level Admin (`role = 'admin'`)

| Route | Nama Halaman | Fungsi Utama |
| :--- | :--- | :--- |
| `/admin/dashboard` | Dashboard Admin | Ringkasan KPI: total aset, alat sedang dipinjam, pengajuan menunggu, total denda terkumpul, **notifikasi/alert barang dikembalikan dalam kondisi rusak**, grafik tren peminjaman, dan 5 log aktivitas terbaru. |
| `/admin/users` | Manajemen Pengguna | Daftar seluruh pengguna, tambah/edit akun (`nama_lengkap`, `email`, `username`, `role`, `no_telp`), ubah status aktif/nonaktif, dan reset password. |
| `/admin/kategori` | Manajemen Kategori | CRUD kategori alat (`nama_kategori`, `deskripsi`) dengan validasi penghapusan (`DELETE RESTRICT` jika masih dipakai alat). |
| `/admin/alat` | Manajemen Inventaris & Barcode | CRUD data alat, input/auto-generate barcode, pembaruan kondisi (`baik`, `rusak ringan`, `rusak berat`), serta pemantauan `stok_tersedia`, `sedang_dipinjam`, dan `total_aset` dari `v_inventaris_alat`. |
| `/admin/peminjaman` | Monitoring Peminjaman | Melihat seluruh daftar transaksi peminjaman dari semua peminjam, filter berdasarkan status (`menunggu`, `disetujui`, `ditolak`, `dikembalikan`) dan rentang tanggal. |
| `/admin/pengembalian` | Riwayat Pengembalian & Denda | Daftar seluruh transaksi pengembalian, kondisi alat kembali, status pelunasan denda (`tidak_ada`, `belum_lunas`, `lunas`), dan rekap total denda per peminjam. |
| `/admin/laporan` | Laporan & Ekspor | Tampilan laporan gabungan dari `v_laporan_peminjaman` dan `v_inventaris_alat` dengan filter periode serta tombol **generate & unduh file `.pdf` dan `.xlsx`**. |
| `/admin/log-aktivitas` | Audit Trail / Log Aktivitas | Menampilkan riwayat lengkap `log_aktivitas` (`waktu`, aktor, jenis `aktivitas`, `keterangan`) dengan pencarian dan filter tanggal. |

### 4.3 Halaman Level Petugas (`role = 'petugas'`)

| Route | Nama Halaman | Fungsi Utama |
| :--- | :--- | :--- |
| `/petugas/dashboard` | Dashboard Operasional | Kartu antrean pengajuan menunggu, jumlah alat sedang dipinjam, daftar peminjaman jatuh tempo hari ini, dan pintasan proses pengembalian. |
| `/petugas/pengajuan` | Verifikasi Pengajuan | Daftar pengajuan berstatus `menunggu`. Tombol **Setujui** (memanggil `sp_setujui_peminjaman` dengan cek stok) dan tombol **Tolak** dengan modal input catatan (memanggil `sp_tolak_peminjaman`). |
| `/petugas/pengembalian` | Proses Pengembalian | Daftar peminjaman berstatus `disetujui`. Form pencatatan pengembalian (`tgl_kembali`, `kondisi_kembali`, `catatan`) dengan pratinjau otomatis `hari_terlambat` dan `denda` sebelum mengeksekusi `sp_proses_pengembalian`. |
| `/petugas/terlambat` | Monitoring Keterlambatan | Daftar khusus peminjaman `disetujui` yang `tgl_kembali_rencana < CURDATE()`, menampilkan jumlah hari terlambat (`DATEDIFF`), estimasi denda berjalan, dan kontak `no_telp` peminjam. |
| `/petugas/inventaris` | Cek Stok & Katalog Alat | Tampilan *read-only* inventaris dari `v_inventaris_alat` (cari berdasarkan `nama_alat`, `kode_alat`, atau `barcode`) untuk verifikasi fisik alat di lab. |
| `/petugas/laporan` | Laporan Transaksi | Melihat serta **generate & unduh file `.pdf` dan `.xlsx`** laporan peminjaman & pengembalian berbasis `v_laporan_peminjaman`. |

### 4.4 Halaman Level Peminjam (`role = 'peminjam'`)

| Route | Nama Halaman | Fungsi Utama |
| :--- | :--- | :--- |
| `/peminjam/dashboard` | Dashboard Peminjam | Menampilkan sisa kuota pinjam aktif (`fn_pinjam_aktif` dari maksimal 3), status pengajuan terbaru, dan peringatan jatuh tempo pengembalian. |
| `/peminjam/katalog` | Katalog Alat | Daftar alat laboratorium dengan filter kategori, pencarian nama/kode, indikator kondisi (`baik`/`rusak ringan`), dan stok tersedia. |
| `/peminjam/ajukan` | Form Pengajuan Peminjaman | Formulir memilih alat, mengisi `jumlah`, `tgl_pinjam`, dan `tgl_kembali_rencana`. Tombol submit nonaktif/menampilkan peringatan jika kuota 3 peminjaman aktif sudah penuh (memanggil `sp_ajukan_peminjaman`). |
| `/peminjam/peminjaman-saya` | Peminjaman Aktif & Status | Menampilkan daftar pengajuan milik sendiri yang berstatus `menunggu`, `disetujui`, dan `ditolak` (lengkap dengan catatan alasan penolakan dari petugas). |
| `/peminjam/riwayat` | Riwayat Pengembalian & Denda | Histori transaksi yang sudah dikembalikan, memuat tanggal kembali aktual, kondisi alat saat dikembalikan, jumlah hari terlambat, dan nominal denda. |

### 4.5 Matriks Hak Akses Halaman (RBAC Matrix)

| Modul / Halaman | Admin | Petugas | Peminjam |
| :--- | :--- | :--- | :--- |
| Login & Profil Pribadi | Akses | Akses | Akses |
| Dashboard | Statistik Global | Operasional Harian | Ringkasan Pribadi |
| Manajemen Pengguna | CRUD | Tidak Ada | Tidak Ada |
| Manajemen Kategori | CRUD | Read-Only | Read-Only (Filter) |
| Manajemen Alat & Barcode | CRUD | Read-Only | Read-Only (Katalog) |
| Pengajuan Peminjaman | Read-Only | Tidak Ada | Create & Read (Milik Sendiri) |
| Verifikasi (Setujui / Tolak) | Read-Only | Eksekusi | Tidak Ada |
| Proses Pengembalian | Read-Only | Eksekusi | Tidak Ada |
| Monitoring Keterlambatan | Read-Only | Read-Only | Hanya Milik Sendiri |
| Laporan (`v_laporan_peminjaman`) | Read & Export | Read & Export | Riwayat Pribadi |
| Log Aktivitas (`log_aktivitas`) | Read-Only | Tidak Ada | Tidak Ada |

---

## 5. Spesifikasi Database (`db_peminjaman_alat`)

Struktur database tetap mengikuti skema `db_peminjaman_alat` dengan penambahan kolom `email` pada tabel `users` untuk mendukung autentikasi berbasis email dan password.

### 5.1 Struktur Tabel

#### 1. Tabel `users` (penambahan kolom `email` untuk login)

| Kolom | Tipe Data | Constraint / Ketentuan |
| :--- | :--- | :--- |
| `id_user` | `INT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `nama_lengkap` | `VARCHAR(100)` | `NOT NULL` |
| `email` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE (uq_users_email)` — kredensial login utama |
| `username` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE (uq_users_username)` |
| `password` | `VARCHAR(255)` | `NOT NULL` (disimpan dalam bentuk hash) |
| `role` | `ENUM('admin','petugas','peminjam')` | `NOT NULL`, `DEFAULT 'peminjam'` |
| `no_telp` | `VARCHAR(15)` | `NULL` |
| `status` | `ENUM('aktif','nonaktif')` | `NOT NULL`, `DEFAULT 'aktif'` |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` |

*(Migrasi jika database sebelumnya sudah dibuat)*:

```sql
ALTER TABLE users
  ADD COLUMN email VARCHAR(100) NOT NULL AFTER nama_lengkap,
  ADD CONSTRAINT uq_users_email UNIQUE (email);
```

#### 2. Tabel `kategori`

| Kolom | Tipe Data | Constraint / Ketentuan |
| :--- | :--- | :--- |
| `id_kategori` | `INT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `nama_kategori` | `VARCHAR(50)` | `NOT NULL`, `UNIQUE (uq_kategori_nama)` |
| `deskripsi` | `VARCHAR(255)` | `NULL` |

#### 3. Tabel `alat`

| Kolom | Tipe Data | Constraint / Ketentuan |
| :--- | :--- | :--- |
| `id_alat` | `INT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `id_kategori` | `INT` | `NOT NULL`, `FOREIGN KEY → kategori(id_kategori)` (`fk_alat_kategori`) |
| `kode_alat` | `VARCHAR(20)` | `NOT NULL`, `UNIQUE (uq_alat_kode)` |
| `barcode` | `VARCHAR(30)` | `NULL`, `UNIQUE (uq_alat_barcode)` |
| `nama_alat` | `VARCHAR(100)` | `NOT NULL` |
| `stok` | `INT` | `NOT NULL`, `DEFAULT 0` |
| `kondisi` | `ENUM('baik','rusak ringan','rusak berat')` | `NOT NULL`, `DEFAULT 'baik'` |
| `keterangan` | `VARCHAR(255)` | `NULL` |

#### 4. Tabel `peminjaman`

| Kolom | Tipe Data | Constraint / Ketentuan |
| :--- | :--- | :--- |
| `id_peminjaman` | `INT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `id_user` | `INT` | `NOT NULL`, `FOREIGN KEY → users(id_user)` (`fk_peminjaman_user`) |
| `id_alat` | `INT` | `NOT NULL`, `FOREIGN KEY → alat(id_alat)` (`fk_peminjaman_alat`) |
| `id_petugas` | `INT` | `NULL`, `FOREIGN KEY → users(id_user)` (`fk_peminjaman_petugas`) |
| `jumlah` | `INT` | `NOT NULL`, `DEFAULT 1`, `CHECK (jumlah > 0)` (`chk_pinjam_jumlah`) |
| `tgl_pengajuan` | `DATETIME` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` |
| `tgl_pinjam` | `DATE` | `NOT NULL` |
| `tgl_kembali_rencana` | `DATE` | `NOT NULL`, `CHECK (tgl_kembali_rencana >= tgl_pinjam)` (`chk_pinjam_tanggal`) |
| `status` | `ENUM('menunggu','disetujui','ditolak','dikembalikan')` | `NOT NULL`, `DEFAULT 'menunggu'` |
| `catatan` | `VARCHAR(255)` | `NULL` |

#### 5. Tabel `pengembalian`

| Kolom | Tipe Data | Constraint / Ketentuan |
| :--- | :--- | :--- |
| `id_pengembalian` | `INT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `id_peminjaman` | `INT` | `NOT NULL`, `UNIQUE (uq_pengembalian_peminjaman)`, `FOREIGN KEY → peminjaman(id_peminjaman)` (`fk_pengembalian_peminjaman`) |
| `id_petugas` | `INT` | `NOT NULL`, `FOREIGN KEY → users(id_user)` (`fk_pengembalian_petugas`) |
| `tgl_kembali` | `DATE` | `NOT NULL` |
| `kondisi_kembali` | `ENUM('baik','rusak ringan','rusak berat')` | `NOT NULL`, `DEFAULT 'baik'` |
| `hari_terlambat` | `INT` | `NOT NULL`, `DEFAULT 0` |
| `denda` | `DECIMAL(10,2)` | `NOT NULL`, `DEFAULT 0` |
| `status_denda` | `ENUM('tidak_ada','belum_lunas','lunas')` | `NOT NULL`, `DEFAULT 'tidak_ada'` |
| `catatan` | `VARCHAR(255)` | `NULL` |

#### 6. Tabel `log_aktivitas`

| Kolom | Tipe Data | Constraint / Ketentuan |
| :--- | :--- | :--- |
| `id_log` | `INT` | `PRIMARY KEY`, `AUTO_INCREMENT` |
| `id_user` | `INT` | `NULL`, `FOREIGN KEY → users(id_user)` (`fk_log_user`) |
| `aktivitas` | `VARCHAR(100)` | `NOT NULL` |
| `keterangan` | `TEXT` | `NULL` |
| `waktu` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` |

### 5.2 Relasi, Index, Routine, Trigger, dan View

- **Relasi Referensial:**
  - `alat.id_kategori` → `kategori.id_kategori` (N:1, `UPDATE CASCADE`, `DELETE RESTRICT`)
  - `peminjaman.id_user` → `users.id_user` (N:1, `UPDATE CASCADE`, `DELETE RESTRICT`)
  - `peminjaman.id_alat` → `alat.id_alat` (N:1, `UPDATE CASCADE`, `DELETE RESTRICT`)
  - `peminjaman.id_petugas` → `users.id_user` (N:1, `NULL`, `UPDATE CASCADE`, `DELETE SET NULL`)
  - `pengembalian.id_peminjaman` → `peminjaman.id_peminjaman` (1:1, `UNIQUE`, `UPDATE CASCADE`, `DELETE RESTRICT`)
  - `pengembalian.id_petugas` → `users.id_user` (N:1, `UPDATE CASCADE`, `DELETE RESTRICT`)
  - `log_aktivitas.id_user` → `users.id_user` (N:1, `NULL`, `UPDATE CASCADE`, `DELETE SET NULL`)
- **Index:** `idx_peminjaman_status` pada `peminjaman(status)`, `idx_alat_nama` pada `alat(nama_alat)`, dan `idx_log_waktu` pada `log_aktivitas(waktu)`.
- **Stored Functions:** `fn_hitung_denda(p_rencana, p_kembali, p_jumlah)` dan `fn_pinjam_aktif(p_id_user)`.
- **Stored Procedures:** `sp_ajukan_peminjaman`, `sp_setujui_peminjaman`, `sp_tolak_peminjaman`, dan `sp_proses_pengembalian`.
- **Triggers:** `trg_alat_bu_cek_stok`, `trg_alat_bi_barcode`, `trg_peminjaman_ai_log`, `trg_peminjaman_au_log`, dan `trg_pengembalian_ai`.
- **Views:** `v_laporan_peminjaman` dan `v_inventaris_alat`.

---

## 6. Kebutuhan Non-Fungsional & Keamanan

- **Proteksi Route (Middleware RBAC):** Setiap endpoint API dan halaman wajib memverifikasi sesi login serta mencocokkan *role* pengguna. Akses lintas *role* (misal `peminjam` mengakses `/admin/users` atau `/petugas/pengajuan`) harus mengembalikan status `403 Forbidden`.
- **Isolasi Data Peminjam:** Query pada halaman `/peminjam/peminjaman-saya` dan `/peminjam/riwayat` wajib memfilter `WHERE id_user = <id_user_login>` agar peminjam tidak dapat melihat transaksi milik pengguna lain.
- **Keamanan Kredensial:** Validasi format email pada form login dan penyimpanan password wajib menggunakan hash (tidak boleh *plain text*).
- **Integritas Transaksi (ACID):** Operasi persetujuan dan pengembalian dieksekusi menggunakan transaksi (`START TRANSACTION`, `FOR UPDATE`, `COMMIT`, `ROLLBACK`) untuk mencegah *race condition* pada stok.

---

## 7. Kriteria Penerimaan (Acceptance Criteria)

| Skenario Uji | Ekspektasi Sistem |
| :--- | :--- |
| **Login Email & RBAC** | Login dengan email + password valid mengarahkan ke dashboard sesuai role. Akun nonaktif ditolak login. Akses ke route milik role lain ditolak (`403`). |
| **Peminjaman Normal & Terlambat** | Persetujuan memotong stok; pengembalian terlambat menghitung `hari_terlambat` dan `denda` (Rp2.000/hari/unit), mengembalikan stok, dan mengubah status menjadi `dikembalikan`. |
| **Stok Tidak Mencukupi** | Persetujuan otomatis `ROLLBACK` dengan pesan `GAGAL`, stok tidak berubah, dan petugas dapat menolak pengajuan dengan catatan. |
| **Batas Peminjaman Aktif** | Pengajuan ke-4 saat sudah memiliki 3 peminjaman aktif (`menunggu`/`disetujui`) diblokir (`SQLSTATE '45000'`). |
| **Auto-Barcode & Inventaris** | Tambah alat baru tanpa isi barcode otomatis menyalin `kode_alat`, dan `v_inventaris_alat` menghitung `total_aset = stok_tersedia + sedang_dipinjam`. |
