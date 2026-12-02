import { randomUUID } from "node:crypto";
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

export const notes = mysqlTable(
  "notes",
  {
    // MySQL has no native gen_random_uuid() default, so the app supplies the id.
    id: varchar("id", { length: 36 })
      .primaryKey()
      .$defaultFn(() => randomUUID()),
    userId: varchar("user_id", { length: 36 })
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    title: varchar("title", { length: 160 }).notNull(),
    content: text("content").default("").notNull(),
    createdAt: datetime("created_at", { mode: "date", fsp: 3 })
      .default(now)
      .notNull(),
    updatedAt: datetime("updated_at", { mode: "date", fsp: 3 })
      .default(now)
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("notes_user_created_id_idx").on(
      table.userId,
      table.createdAt,
      table.id,
    ),
  ],
);
