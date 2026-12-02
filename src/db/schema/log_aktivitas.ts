import { sql } from "drizzle-orm";
import {
  int,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";
import { users } from "./users";

export const logAktivitas = mysqlTable("log_aktivitas", {
  idLog: int("id_log").primaryKey().autoincrement(),
  idUser: int("id_user").references(() => users.idUser, {
    onUpdate: "cascade",
    onDelete: "set null",
  }),
  aktivitas: varchar("aktivitas", { length: 100 }).notNull(),
  keterangan: text("keterangan"),
  waktu: timestamp("waktu")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export type LogAktivitasRow = typeof logAktivitas.$inferSelect;
