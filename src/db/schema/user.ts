import { sql } from "drizzle-orm";
import {
  boolean,
  datetime,
  mysqlTable,
  text,
  varchar,
} from "drizzle-orm/mysql-core";

const now = sql`CURRENT_TIMESTAMP(3)`;

export const user = mysqlTable("user", {
  // MySQL indexes need a bounded length, so ids are varchar rather than text.
  id: varchar("id", { length: 36 }).primaryKey(),
  name: text("name").notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  emailVerified: boolean("email_verified").default(false).notNull(),
  image: text("image"),
  // Better Auth admin plugin. `role` holds one name, or several separated by
  // commas. Signup cannot set it; see src/lib/permissions.ts for the roles.
  role: text("role"),
  banned: boolean("banned").default(false),
  banReason: text("ban_reason"),
  banExpires: datetime("ban_expires", { mode: "date", fsp: 3 }),
  createdAt: datetime("created_at", { mode: "date", fsp: 3 })
    .default(now)
    .notNull(),
  updatedAt: datetime("updated_at", { mode: "date", fsp: 3 })
    .default(now)
    .$onUpdate(() => new Date())
    .notNull(),
});
