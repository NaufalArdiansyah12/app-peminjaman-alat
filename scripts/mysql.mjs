export function databaseUrl(value = process.env.DATABASE_URL) {
  try {
    const url = new URL(value);
    if (
      !["mysql:", "mysql2:"].includes(url.protocol) ||
      !url.hostname ||
      url.pathname.length < 2 ||
      url.hash
    )
      throw new Error();
    return value;
  } catch {
    throw new Error(
      "Set DATABASE_URL to a MySQL connection string, or run npm run setup to point it at a local MySQL server.",
    );
  }
}

export function localDatabaseUrl(env) {
  return `mysql://${encodeURIComponent(env.MYSQL_USER)}:${encodeURIComponent(env.MYSQL_PASSWORD)}@${env.MYSQL_HOST}:${env.MYSQL_PORT}/${encodeURIComponent(env.MYSQL_DB)}`;
}

export function managesLocalDatabase(env = process.env) {
  return Boolean(
    env.MYSQL_USER &&
    env.MYSQL_PASSWORD &&
    env.MYSQL_DB &&
    env.MYSQL_HOST &&
    env.MYSQL_PORT &&
    env.DATABASE_URL === localDatabaseUrl(env),
  );
}

export function databaseError(error) {
  const code = error.cause?.code || error.code;
  const explanations = {
    ECONNREFUSED:
      "MySQL is not reachable. Start your MySQL/MariaDB server (for example XAMPP, or `sudo systemctl start mysql`), or check the host and port in DATABASE_URL.",
    ENOTFOUND: "The MySQL host could not be found. Check DATABASE_URL.",
    ETIMEDOUT:
      "The MySQL connection timed out. Check network access and your database host.",
    ER_ACCESS_DENIED_ERROR:
      "MySQL rejected the credentials. Check your private environment settings.",
    ER_DBACCESS_DENIED_ERROR:
      "The MySQL user lacks access to this database. Grant it access or check DATABASE_URL.",
    ER_BAD_DB_ERROR: "The configured MySQL database does not exist. Create it or run npm run db:migrate.",
  };
  return (
    explanations[code] ||
    `MySQL operation failed${code ? ` (${code})` : ""}. Check the connection, permissions, and migration SQL. Connection strings are not printed.`
  );
}
