import {
  date,
  decimal,
  int,
  mysqlEnum,
  mysqlTable,
  varchar,
} from "drizzle-orm/mysql-core";
import { peminjaman } from "./peminjaman";
import { users } from "./users";

export const pengembalian = mysqlTable("pengembalian", {
  idPengembalian: int("id_pengembalian").primaryKey().autoincrement(),
  idPeminjaman: int("id_peminjaman")
    .notNull()
    .unique("uq_pengembalian_peminjaman")
    .references(() => peminjaman.idPeminjaman, {
      onUpdate: "cascade",
      onDelete: "restrict",
    }),
  idPetugas: int("id_petugas")
    .notNull()
    .references(() => users.idUser, {
      onUpdate: "cascade",
      onDelete: "restrict",
    }),
  tglKembali: date("tgl_kembali", { mode: "string" }).notNull(),
  kondisiKembali: mysqlEnum("kondisi_kembali", [
    "baik",
    "rusak ringan",
    "rusak berat",
  ])
    .notNull()
    .default("baik"),
  hariTerlambat: int("hari_terlambat").notNull().default(0),
  denda: decimal("denda", { precision: 10, scale: 2 })
    .notNull()
    .default("0.00"),
  statusDenda: mysqlEnum("status_denda", [
    "tidak_ada",
    "belum_lunas",
    "lunas",
  ])
    .notNull()
    .default("tidak_ada"),
  catatan: varchar("catatan", { length: 255 }),
});

export type PengembalianRow = typeof pengembalian.$inferSelect;
export type StatusDenda = PengembalianRow["statusDenda"];
