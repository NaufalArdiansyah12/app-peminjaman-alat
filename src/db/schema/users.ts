import { sql } from "drizzle-orm";
import {
  int,
  mysqlEnum,
  mysqlTable,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  idUser: int("id_user").primaryKey().autoincrement(),
  namaLengkap: varchar("nama_lengkap", { length: 100 }).notNull(),
  email: varchar("email", { length: 100 }).notNull().unique("uq_users_email"),
  username: varchar("username", { length: 50 })
    .notNull()
    .unique("uq_users_username"),
  password: varchar("password", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["admin", "petugas", "peminjam"])
    .notNull()
    .default("peminjam"),
  noTelp: varchar("no_telp", { length: 15 }),
  status: mysqlEnum("status", ["aktif", "nonaktif"])
    .notNull()
    .default("aktif"),
  createdAt: timestamp("created_at")
    .notNull()
    .default(sql`CURRENT_TIMESTAMP`),
});

export type UserRow = typeof users.$inferSelect;
export type UserRole = UserRow["role"];
export type UserStatus = UserRow["status"];
