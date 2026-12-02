import "server-only";
import type { RowDataPacket } from "mysql2";
import { db } from "@/db";

export interface BackupPayload {
  version: number;
  app: string;
  createdAt: string;
  tables: Record<string, Record<string, unknown>[]>;
}

export interface TableSummary {
  name: string;
  rows: number;
}

const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;

function normalizeValueForMysql(value: unknown): unknown {
  if (typeof value === "string" && ISO_DATE_REGEX.test(value)) {
    const parsed = new Date(value);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed;
    }
  }
  return value;
}

async function getExistingTableNames(): Promise<string[]> {
  const pool = db.$client.promise();
  const [rows] = await pool.query<RowDataPacket[]>("SHOW TABLES");
  return rows
    .map((row) => Object.values(row)[0])
    .filter((name): name is string => typeof name === "string" && name.length > 0);
}

export async function getDatabaseSummary(): Promise<TableSummary[]> {
  const pool = db.$client.promise();
  const tableNames = await getExistingTableNames();
  const summaries: TableSummary[] = [];

  for (const name of tableNames) {
    const [countRows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) AS total FROM \`${name}\``,
    );
    summaries.push({
      name,
      rows: Number(countRows[0]?.total ?? 0),
    });
  }

  return summaries;
}

export async function createDatabaseBackup(): Promise<BackupPayload> {
  const pool = db.$client.promise();
  const tableNames = await getExistingTableNames();
  const tables: Record<string, Record<string, unknown>[]> = {};

  for (const name of tableNames) {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT * FROM \`${name}\``,
    );
    tables[name] = rows as Record<string, unknown>[];
  }

  return {
    version: 1,
    app: "app-peminjaman-alat",
    createdAt: new Date().toISOString(),
    tables,
  };
}

export async function restoreDatabaseBackup(
  payload: BackupPayload,
): Promise<{ restoredTables: TableSummary[] }> {
  if (
    !payload ||
    typeof payload !== "object" ||
    payload.version !== 1 ||
    !payload.tables ||
    typeof payload.tables !== "object" ||
    Array.isArray(payload.tables)
  ) {
    throw new Error("Format file backup tidak valid.");
  }

  const existingTables = new Set(await getExistingTableNames());
  const conn = await db.$client.promise().getConnection();
  const restoredTables: TableSummary[] = [];

  try {
    await conn.query("SET FOREIGN_KEY_CHECKS = 0");

    for (const [tableName, rows] of Object.entries(payload.tables)) {
      if (!existingTables.has(tableName)) {
        continue;
      }
      if (!Array.isArray(rows)) {
        throw new Error(`Data tabel "${tableName}" tidak valid.`);
      }

      await conn.query(`DELETE FROM \`${tableName}\``);

      if (rows.length > 0) {
        const columns = Object.keys(rows[0]);
        if (columns.length > 0) {
          const escapedCols = columns.map((c) => `\`${c}\``).join(", ");
          const chunkSize = 100;

          for (let i = 0; i < rows.length; i += chunkSize) {
            const chunk = rows.slice(i, i + chunkSize);
            const placeholders = chunk
              .map(() => `(${columns.map(() => "?").join(", ")})`)
              .join(", ");
            const values: unknown[] = [];

            for (const row of chunk) {
              for (const col of columns) {
                values.push(normalizeValueForMysql(row[col]));
              }
            }

            await conn.query(
              `INSERT INTO \`${tableName}\` (${escapedCols}) VALUES ${placeholders}`,
              values,
            );
          }
        }
      }

      restoredTables.push({ name: tableName, rows: rows.length });
    }

    return { restoredTables };
  } finally {
    await conn.query("SET FOREIGN_KEY_CHECKS = 1");
    conn.release();
  }
}
