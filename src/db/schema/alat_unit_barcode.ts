import { sql } from "drizzle-orm";
import { int, mysqlEnum, mysqlTable, timestamp, varchar } from "drizzle-orm/mysql-core";
import { alat } from "./alat";

export const alatUnitBarcode = mysqlTable("alat_unit_barcode", {
  idUnit: int("id_unit").primaryKey().autoincrement(),
  idAlat: int("id_alat")
    .notNull()
    .references(() => alat.idAlat, {
      onUpdate: "cascade",
      onDelete: "cascade",
    }),
  unitKe: int("unit_ke").notNull(),
  kodeBarcodeUnit: varchar("kode_barcode_unit", { length: 50 })
    .notNull()
    .unique("uq_alat_unit_kode"),
  statusUnit: mysqlEnum("status_unit", ["tersedia", "dipinjam"])
    .notNull()
    .default("tersedia"),
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export type AlatUnitBarcodeRow = typeof alatUnitBarcode.$inferSelect;
