import { existsSync } from "node:fs";
import { resolve } from "node:path";
import { createPool } from "mysql2/promise";
import { assertNode, loadEnvironment, root } from "./lib.mjs";
import { databaseUrl, databaseError } from "./mysql.mjs";

let failures = 0;
async function check(label, fn) {
  try {
    await fn();
    console.log(`✓ ${label}`);
  } catch (error) {
    failures++;
    console.error(`✗ ${label}: ${error.message}`);
  }
}

await loadEnvironment();
await check("Node.js", assertNode);
await check("Auth secret", () => {
  if ((process.env.BETTER_AUTH_SECRET?.length ?? 0) < 32)
    throw new Error(
      "Run npm run setup or set BETTER_AUTH_SECRET to 32+ characters.",
    );
});
await check("Auth URL", () => {
  const url = new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000");
  if (
    !["http:", "https:"].includes(url.protocol) ||
    url.pathname !== "/" ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  )
    throw new Error(
      "BETTER_AUTH_URL must be an origin such as http://localhost:3000.",
    );
});
await check("MySQL connection and authentication tables", async () => {
  const pool = createPool({
    uri: databaseUrl(),
    connectionLimit: 1,
    connectTimeout: 5000,
  });
  try {
    const [rows] = await pool.query(
      "SELECT table_name FROM information_schema.tables WHERE table_schema = DATABASE() AND table_name IN (?, ?, ?, ?)",
      ["user", "session", "account", "verification"],
    );
    if (!Array.isArray(rows) || rows.length !== 4)
      throw new Error(
        "Run npm run db:migrate to create the authentication tables.",
      );
  } catch (error) {
    if (error.message?.startsWith("Run npm run db:migrate")) throw error;
    throw new Error(databaseError(error));
  } finally {
    await pool.end().catch(() => {});
  }
});
await check("Project instructions and skills", () => {
  for (const path of [
    "AGENTS.md",
    "agent.md",
    ".agents/skills/dev-database/SKILL.md",
    ".agents/skills/build-feature/SKILL.md",
    ".agents/skills/create-variant/SKILL.md",
    ".agents/skills/starter-setup/SKILL.md",
  ]) {
    if (!existsSync(resolve(root, path))) throw new Error(`Missing ${path}`);
  }
});
await check("Context7 configuration files", () => {
  for (const path of [
    ".mcp.json",
    ".cursor/mcp.json",
    ".vscode/mcp.json",
    ".codex/config.toml",
  ]) {
    if (!existsSync(resolve(root, path))) throw new Error(`Missing ${path}`);
  }
});
console.log(
  "\nContext7 is checked inside your AI editor; this command checks local configuration and MySQL only.",
);
process.exitCode = failures ? 1 : 0;
