import { sql } from "drizzle-orm";
import { int, mysqlTable, timestamp } from "drizzle-orm/mysql-core";
import { alatUnitBarcode } from "./alat_unit_barcode";
import { peminjaman } from "./peminjaman";

export const peminjamanUnit = mysqlTable("peminjaman_unit", {
  idPeminjamanUnit: int("id_peminjaman_unit").primaryKey().autoincrement(),
  idPeminjaman: int("id_peminjaman")
    .notNull()
    .references(() => peminjaman.idPeminjaman, {
      onUpdate: "cascade",
      onDelete: "cascade",
    }),
  idUnit: int("id_unit")
    .notNull()
    .references(() => alatUnitBarcode.idUnit, {
      onUpdate: "cascade",
      onDelete: "restrict",
    }),
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export type PeminjamanUnitRow = typeof peminjamanUnit.$inferSelect;
