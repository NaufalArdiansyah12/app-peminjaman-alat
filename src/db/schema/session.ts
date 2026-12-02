import { sql } from "drizzle-orm";
import {
  datetime,
  index,
  mysqlTable,
  text,
  varchar,
} from "drizzle-orm/mysql-core";
import { user } from "./user";

const now = sql`CURRENT_TIMESTAMP(3)`;

export const session = mysqlTable(
  "session",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    expiresAt: datetime("expires_at", { mode: "date", fsp: 3 }).notNull(),
    // Indexed and unique, so it must be bounded in MySQL.
    token: varchar("token", { length: 255 }).notNull().unique(),
    createdAt: datetime("created_at", { mode: "date", fsp: 3 })
      .default(now)
      .notNull(),
    updatedAt: datetime("updated_at", { mode: "date", fsp: 3 })
      .default(now)
      .$onUpdate(() => new Date())
      .notNull(),
    ipAddress: text("ip_address"),
    userAgent: text("user_agent"),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    // Set by the admin plugin while an admin is impersonating this user.
    impersonatedBy: varchar("impersonated_by", { length: 36 }),
  },
  (table) => [index("session_user_id_idx").on(table.userId)],
);
