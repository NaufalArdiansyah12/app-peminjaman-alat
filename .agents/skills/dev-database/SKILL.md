---
name: dev-database
description: Check, inspect, or troubleshoot this starter's local MySQL development database while preserving its data.
---

Read `docs/local-development.md` and `scripts/database.mjs`. The Next.js app and the MySQL server both run on the host; this starter does not use Docker for the database.

- First run with missing dependencies: `npm run setup`. With dependencies installed, `npm run predev` then `npm run db:up` (which generates missing local settings and confirms the connection) and `npm run doctor`.
- Inspect: `npm run db:status` prints the connected MySQL version and database name, then `npm run doctor`.
- `npm run db:logs` explains where your MySQL server keeps its logs. Logs may contain application data; summarize the relevant error instead of pasting them into documentation tools.
- `npm run db:down` does nothing to your server; the starter does not manage it. Stop MySQL yourself (for example the XAMPP control panel) only when the user asks.

The connection comes from `MYSQL_*` values or `DATABASE_URL` in `.env.local`. Preserve them on retries and when moving the folder. Changing an environment password does not rotate a server account's password. Never drop the database, delete tables, or regenerate credentials to repair connectivity or migrations.

A supplied external `DATABASE_URL` is used directly. Do not switch it to another database or modify external services as a repair. An optional `MIGRATION_DATABASE_URL` takes precedence for migrations. A missing table calls for migration, not a reset.

If MySQL is stopped, start the existing local server when the environment permits, then retry. If startup needs user interaction (for example clicking Start MySQL in XAMPP), name that single prerequisite in plain language and continue independent feature work. Do not provision a hosted service or repeatedly retry an unchanged failure.

Use Context7 per `AGENTS.md` before changing library-specific behavior. For changes to the setup flow, run `npm run test:setup`; it exercises a disposable fresh copy. Never point this check at the user's database.

The default app database is `db_peminjaman_alat_starter`, kept separate from any existing app data such as `db_peminjaman_alat`.
