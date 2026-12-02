# Local development database

Open this folder in your AI editor and describe the app you want:

> Build a personal reading list with accounts. Set up this project, run it, and let each person manage their own books.

`AGENTS.md` tells the agent to handle setup before continuing your feature. `agent.md` points to the same instructions. The project skills provide setup, database troubleshooting, feature-building, and derivative workflows.

## What runs where

Next.js runs on your computer for normal development and hot reload. The database is your **own local MySQL/MariaDB server** (for example XAMPP or `mysql-server`); this starter does not start a container for it. You need Node.js 22.12+ and a running MySQL server reachable on `127.0.0.1:3306`.

```sh
npm run setup
npm run dev
```

Setup installs pinned dependencies, generates missing private settings in ignored `.env.local`, writes the local MySQL connection settings, creates the app database if it is missing, applies committed Drizzle migrations, and checks the result. It can be repeated without changing credentials or deleting records. If MySQL is not running, the script gives a specific message; start MySQL and retry.

The agent can use `npm run predev` then `npm run doctor` when dependencies already exist. `npm run dev` also runs preparation automatically. If the browser uses a different port, `BETTER_AUTH_URL` must match the actual app origin. Database and app ports are separate.

## Which database

By default the app database is `db_peminjaman_alat_starter`, separate from any existing `db_peminjaman_alat` data. The connection comes from `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, and `MYSQL_DB`, or from `DATABASE_URL`.

## Database commands

| Command              | Result                                                         |
| -------------------- | -------------------------------------------------------------- |
| `npm run db:up`      | Generate missing local settings and confirm MySQL is reachable |
| `npm run db:status`  | Show the connected MySQL version and database name             |
| `npm run db:logs`    | Explain where your MySQL server keeps its logs                 |
| `npm run db:down`    | No-op for your own server; stop MySQL from your system instead  |
| `npm run db:migrate` | Create the database if needed and apply committed migrations    |
| `npm run doctor`     | Verify connection, auth tables, and project tooling files       |

Preserve `.env.local` across restarts. Do not drop the database or delete tables to fix a password or migration error. Changing the environment password does not change an existing server account's password.

## Existing MySQL connections

If you set `DATABASE_URL` before setup, the script keeps it. Use a database dedicated to your app. `MIGRATION_DATABASE_URL` is optional for a separate direct connection. `npm run doctor` checks the connection.

## Verify a fresh start

```sh
npm run test:setup
```

This integration check creates a temporary source copy with no dependencies or environment file and runs setup. It removes only its own temporary copy. Package registry access is required. The main project's environment and database are never used.
