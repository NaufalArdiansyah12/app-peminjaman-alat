import "server-only";
import { drizzle } from "drizzle-orm/mysql2";
import { createPool } from "mysql2";
import { env } from "@/lib/env";
import * as schema from "./schema";

function connect() {
  const pool = createPool({
    uri: env.DATABASE_URL,
    connectionLimit: 5,
    connectTimeout: 5000,
    // Return DATETIME/DATE columns as JS Date objects.
    timezone: "Z",
  });
  pool.on("error", (error: NodeJS.ErrnoException) => {
    console.error(
      `An idle MySQL connection failed (${error.code ?? "unknown"}). Check that the database server is running.`,
    );
  });
  return drizzle(pool, { schema, mode: "default" });
}

// Prevent extra connection pools during development hot reloads.
const globalDb = globalThis as unknown as {
  starterMysqlDb?: ReturnType<typeof connect>;
};
export const db = globalDb.starterMysqlDb ?? connect();
if (process.env.NODE_ENV !== "production") globalDb.starterMysqlDb = db;
