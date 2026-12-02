import { sql } from "drizzle-orm";
import {
  date,
  datetime,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  varchar,
} from "drizzle-orm/mysql-core";
import { alat } from "./alat";
import { users } from "./users";

export const peminjaman = mysqlTable("peminjaman", {
  idPeminjaman: int("id_peminjaman").primaryKey().autoincrement(),
  idUser: int("id_user")
    .notNull()
    .references(() => users.idUser, {
      onUpdate: "cascade",
      onDelete: "restrict",
    }),
  idAlat: int("id_alat")
    .notNull()
    .references(() => alat.idAlat, {
      onUpdate: "cascade",
      onDelete: "restrict",
    }),
  idPetugas: int("id_petugas").references(() => users.idUser, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),
  jumlah: int("jumlah").notNull().default(1),
  tglPengajuan: datetime("tgl_pengajuan", { mode: "date" })
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
  tglPinjam: date("tgl_pinjam", { mode: "string" }).notNull(),
  tglKembaliRencana: date("tgl_kembali_rencana", { mode: "string" }).notNull(),
  status: mysqlEnum("status", [
    "menunggu",
    "disetujui",
    "ditolak",
    "dikembalikan",
  ])
    .notNull()
    .default("menunggu"),
  catatan: varchar("catatan", { length: 255 }),
  unitBarcodes: json("unit_barcodes").$type<string[]>(),
});

export type PeminjamanRow = typeof peminjaman.$inferSelect;
export type StatusPeminjaman = PeminjamanRow["status"];
