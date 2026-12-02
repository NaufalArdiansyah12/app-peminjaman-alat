// Grants a role to an existing account: npm run role:set -- <email> <role>
// Roles are only meaningful if they exist in src/lib/permissions.ts. Signup
// never sets a role, so promoting the first admin happens here.
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { createPool } from "mysql2/promise";
import { loadEnvironment, root } from "./lib.mjs";
import { databaseUrl, databaseError } from "./mysql.mjs";

const [email, role] = process.argv.slice(2);
if (!email || !role) {
  console.error(
    "Usage: npm run role:set -- <email> <role>\n" +
      "Use a comma-separated list to grant several roles, e.g. admin,support.\n" +
      'Pass "" to clear the role and fall back to the default.',
  );
  process.exit(1);
}
if (!/^[a-z0-9_,-]*$/i.test(role)) {
  console.error("A role name may contain letters, digits, _, - and commas.");
  process.exit(1);
}

// Read the declared roles so a typo is caught before it silently grants nothing.
const declared = [
  ...readFileSync(resolve(root, "src/lib/permissions.ts"), "utf8")
    .split("export const roles")[1]
    ?.matchAll(/^\s{2}([A-Za-z0-9_]+):\s*ac\.newRole/gm),
].map((match) => match[1]);
const unknown = role
  .split(",")
  .map((name) => name.trim())
  .filter((name) => name && !declared.includes(name));
if (unknown.length)
  console.warn(
    `Warning: ${unknown.join(", ")} is not declared in src/lib/permissions.ts and grants nothing.`,
  );

await loadEnvironment();
const pool = createPool({ uri: databaseUrl(), connectionLimit: 1, connectTimeout: 5000 });
try {
  const [result] = await pool.execute(
    "UPDATE `user` SET role = ?, updated_at = CURRENT_TIMESTAMP(3) WHERE lower(email) = lower(?)",
    [role || null, email],
  );
  if (!result.affectedRows) {
    console.error(`No account found for ${email}. Sign up first, then retry.`);
    process.exitCode = 1;
  } else {
    const [rows] = await pool.execute(
      "SELECT email, role FROM `user` WHERE lower(email) = lower(?) LIMIT 1",
      [email],
    );
    const row = rows[0];
    console.log(`${row.email} now has role: ${row.role ?? "(default)"}`);
    console.log("Sign out and back in, or reload, to pick up the new access.");
  }
} catch (error) {
  console.error(databaseError(error));
  process.exitCode = 1;
} finally {
  await pool.end().catch(() => {});
}
