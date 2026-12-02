import {
  int,
  longtext,
  mysqlEnum,
  mysqlTable,
  varchar,
} from "drizzle-orm/mysql-core";
import { kategori } from "./kategori";

export const alat = mysqlTable("alat", {
  idAlat: int("id_alat").primaryKey().autoincrement(),
  idKategori: int("id_kategori")
    .notNull()
    .references(() => kategori.idKategori, {
      onUpdate: "cascade",
      onDelete: "restrict",
    }),
  kodeAlat: varchar("kode_alat", { length: 20 })
    .notNull()
    .unique("uq_alat_kode"),
  barcode: varchar("barcode", { length: 30 }).unique("uq_alat_barcode"),
  namaAlat: varchar("nama_alat", { length: 100 }).notNull(),
  stok: int("stok").notNull().default(0),
  kondisi: mysqlEnum("kondisi", ["baik", "rusak ringan", "rusak berat"])
    .notNull()
    .default("baik"),
  gambar: longtext("gambar"),
  keterangan: varchar("keterangan", { length: 255 }),
});

export type AlatRow = typeof alat.$inferSelect;
export type KondisiAlat = AlatRow["kondisi"];
