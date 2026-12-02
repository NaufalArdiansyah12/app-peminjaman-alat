import { spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { localDatabaseUrl, databaseUrl } from "./mysql.mjs";

export const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

export function assertNode() {
  const [major, minor] = process.versions.node.split(".").map(Number);
  if (major < 22 || (major === 22 && minor < 12))
    throw new Error(
      "Install Node.js 22.12 or newer from https://nodejs.org, then try again.",
    );
}

export function runNpm(args, cwd = root) {
  const npmCli = process.env.npm_execpath;
  const result = npmCli
    ? spawnSync(process.execPath, [npmCli, ...args], { cwd, stdio: "inherit" })
    : spawnSync(process.platform === "win32" ? "npm.cmd" : "npm", args, {
        cwd,
        stdio: "inherit",
        shell: process.platform === "win32",
      });
  if (result.error) throw result.error;
  if (result.status !== 0)
    throw new Error(
      `npm ${args.join(" ")} failed. Fix the error above and run it again.`,
    );
}

export async function loadEnvironment(cwd = root) {
  const { default: nextEnv } = await import("@next/env");
  nextEnv.loadEnvConfig(cwd, process.env.NODE_ENV !== "production");
}

export async function prepareEnvironment(cwd = root) {
  await loadEnvironment(cwd);
  const additions = {};
  if (!process.env.BETTER_AUTH_SECRET)
    additions.BETTER_AUTH_SECRET = randomBytes(32).toString("hex");
  if (!process.env.DATABASE_URL) {
    // Local MySQL defaults. Override via .env.local if your server differs.
    const local = {
      MYSQL_HOST: process.env.MYSQL_HOST || "127.0.0.1",
      MYSQL_PORT: process.env.MYSQL_PORT || "3306",
      MYSQL_USER: process.env.MYSQL_USER || "root",
      MYSQL_PASSWORD:
        process.env.MYSQL_PASSWORD ??
        process.env.MYSQL_PASS ??
        "",
      MYSQL_DB: process.env.MYSQL_DB || "db_peminjaman_alat_starter",
    };
    if (
      !/^\d+$/.test(local.MYSQL_PORT) ||
      Number(local.MYSQL_PORT) < 1 ||
      Number(local.MYSQL_PORT) > 65535
    )
      throw new Error("MYSQL_PORT must be between 1 and 65535.");
    for (const [key, value] of Object.entries(local))
      if (!process.env[key]) additions[key] = value;
    additions.DATABASE_URL = localDatabaseUrl(local);
  }
  databaseUrl(process.env.DATABASE_URL || additions.DATABASE_URL);
  const envFile = resolve(cwd, ".env.local");
  if (Object.keys(additions).length) {
    // Quote values and escape dollars so dotenv expansion preserves credentials.
    const lines = Object.entries(additions)
      .map(
        ([key, value]) =>
          `${key}=${JSON.stringify(value).replace(/\$/g, "\\$")}`,
      )
      .join("\n");
    writeFileSync(envFile, `\n${lines}\n`, { flag: "a", mode: 0o600 });
    Object.assign(process.env, additions);
    console.log(
      "Prepared missing local environment settings. Existing values were preserved.",
    );
  } else if (!existsSync(envFile) && !existsSync(resolve(cwd, ".env"))) {
    writeFileSync(
      envFile,
      "# Configuration is supplied by the environment.\n",
      { mode: 0o600 },
    );
  }
}
