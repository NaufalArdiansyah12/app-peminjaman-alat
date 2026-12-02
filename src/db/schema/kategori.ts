import { int, mysqlTable, varchar } from "drizzle-orm/mysql-core";

export const kategori = mysqlTable("kategori", {
  idKategori: int("id_kategori").primaryKey().autoincrement(),
  namaKategori: varchar("nama_kategori", { length: 50 })
    .notNull()
    .unique("uq_kategori_nama"),
  deskripsi: varchar("deskripsi", { length: 255 }),
});

export type KategoriRow = typeof kategori.$inferSelect;
