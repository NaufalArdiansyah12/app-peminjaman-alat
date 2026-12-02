import { createPool } from "mysql2/promise";
import {
  loadEnvironment,
  prepareEnvironment,
  assertNode,
} from "./lib.mjs";
import { databaseUrl, databaseError, managesLocalDatabase } from "./mysql.mjs";

try {
  assertNode();
  const action = process.argv[2];
  if (!["up", "down", "status", "logs"].includes(action))
    throw new Error("Use npm run db:up, db:down, db:status, or db:logs.");

  // db:up also works before first setup when dependencies are installed.
  if (action === "up") await prepareEnvironment();
  else await loadEnvironment();
  const url = databaseUrl();

  if (action === "down") {
    console.log(
      "This starter uses your own MySQL server, so there is no container to stop. Stop it from your system (for example the XAMPP panel) if you need to.",
    );
    process.exit(0);
  }

  const pool = createPool({ uri: url, connectionLimit: 1, connectTimeout: 5000 });
  try {
    const [[row]] = await pool.query("SELECT DATABASE() AS db, VERSION() AS v");
    if (action === "status")
      console.log(`Connected to MySQL ${row.v} (database: ${row.db}).`);
    else if (action === "up")
      console.log(`MySQL is reachable (database: ${row.db}).`);
    else if (action === "logs")
      console.log(
        managesLocalDatabase()
          ? "Logs come from your own MySQL server; check its log file or service manager."
          : "Logs come from your MySQL server; check its log file.",
      );
  } catch (error) {
    throw new Error(databaseError(error));
  } finally {
    await pool.end().catch(() => {});
  }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
