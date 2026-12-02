import { resolve } from "node:path";
import { createPool } from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";
import { loadEnvironment, root } from "./lib.mjs";
import { databaseUrl, databaseError } from "./mysql.mjs";

await loadEnvironment();
const url = databaseUrl(
  process.env.MIGRATION_DATABASE_URL || process.env.DATABASE_URL,
);

// Create the target database if it is missing, so a fresh checkout just works.
const dbName = decodeURIComponent(new URL(url).pathname.slice(1));
const adminUrl = new URL(url);
adminUrl.pathname = "/";
let admin;
let pool;
try {
  admin = createPool({ uri: adminUrl.toString(), connectionLimit: 1 });
  await admin.query(
    `CREATE DATABASE IF NOT EXISTS \`${dbName.replace(/`/g, "``")}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  );
} catch {
  // If the user cannot create databases, assume it already exists and continue.
} finally {
  await admin?.end().catch(() => {});
}

try {
  pool = createPool({ uri: url, connectionLimit: 1, connectTimeout: 5000 });
  await migrate(drizzle(pool), { migrationsFolder: resolve(root, "drizzle") });
  console.log("MySQL migrations applied.");
} catch (error) {
  console.error(databaseError(error));
  process.exitCode = 1;
} finally {
  await pool?.end().catch(() => {});
}
