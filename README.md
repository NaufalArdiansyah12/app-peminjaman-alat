# Base MySQL — ngodingpakeai starter (Starter Next JS)

The **MySQL edition** of the base starter: **Next.js, Drizzle ORM, MySQL, Better Auth, Tailwind CSS, shadcn/ui, and Motion**. It includes working accounts, a blank protected app, an authenticated Notes API demonstrating the backend standard, project skills, and Context7 configuration.

This copy was converted from the original PostgreSQL template to run against a **local MySQL/MariaDB server** (for example XAMPP or `mysql-server`). It does not use Docker for the database.

## Start here

You need **Node.js 22.12 or newer** and a **running MySQL/MariaDB server** on `127.0.0.1:3306`.

```sh
npm run setup
npm run dev
```

Open [localhost:3000](http://localhost:3000) and create your own account.

`npm run setup` installs pinned dependencies, generates a private auth secret, writes local MySQL connection settings to the ignored `.env.local`, creates the app database if it is missing, applies migrations, and runs diagnostics. Repeated setup preserves existing values and records.

## Which database is used

By default the starter connects to `mysql://root@127.0.0.1:3306/db_peminjaman_alat_starter`. It uses a **separate database** from your existing `db_peminjaman_alat`, so your own tables (alat, kategori, peminjaman, users, …) are never touched.

To use another server or database, set a connection string in `.env.local` **before** running setup:

```dotenv
DATABASE_URL=mysql://user:password@127.0.0.1:3306/your_database
```

Then run the same setup and dev commands. Migrations target that database. Use a database dedicated to this app.

If your provider supplies separate pooled and direct connections, use the pooled URL for `DATABASE_URL` and the direct URL for `MIGRATION_DATABASE_URL`. Migration commands prefer the latter. Do not commit either URL.

## Build with a prompt

Enable Context7 once in your editor; see [AI editor setup](docs/ai-workflow.md). Then try:

> Read AGENTS.md and use build-feature. Create a personal reading list. Let me add books, mark them finished, and delete them. Each account should only see its own books. Use Drizzle with MySQL and Context7 for current documentation. Build the smallest working version and test it.

No model API key is required by the app. The AI integration supports your coding workflow; runtime chatbot features belong in a derivative.

## What is included

| Area           | Included                                                                    |
| -------------- | --------------------------------------------------------------------------- |
| App            | Next.js App Router, React, strict TypeScript                                |
| Data           | Drizzle ORM, mysql2 connection pool, MySQL migrations                       |
| Local database | Your local MySQL/MariaDB server, dedicated app database, random auth secret |
| Accounts       | Better Auth signup/signin/signout, real server-side sessions                |
| Roles          | Better Auth access control, permission-guarded API routes and admin page    |
| UI             | Tailwind v4, shadcn/ui primitives, Lucide icons, Motion with reduced motion |
| AI workflow    | AGENTS.md + agent.md, four project skills, Context7 configs for four editors |
| Quality        | Lint, types, formatting, MySQL tests, browser auth tests, CI                |
| Derivatives    | Safe source copier retaining MySQL tooling and base version metadata        |

## Backend example

The [Notes API](docs/backend.md) demonstrates the standard: **API routes → Better Auth session checks and validation → services → Drizzle/MySQL**. It supports real CRUD with per-account ownership. Database queries live in `src/services/`; each Drizzle table lives in its own file under `src/db/schema/`. The feature-building skill follows this structure for future prompts.

The same doc covers **role-based access**: `src/lib/permissions.ts` declares resources and roles, `/api/admin/notes` and `/admin` are guarded by permissions rather than a session alone, and `npm run role:set -- you@example.com admin` promotes an account. Signup can never set a role.

## Commands

| Command                       | What it does                                                          |
| ----------------------------- | --------------------------------------------------------------------- |
| `npm run setup`               | Install, configure, check MySQL, migrate, diagnose                    |
| `npm run dev`                 | Prepare the database and start the development app                    |
| `npm run db:up`               | Confirm the local MySQL server is reachable                           |
| `npm run db:status`           | Show the connected MySQL version and database name                    |
| `npm run db:logs`             | Explain where to find your MySQL server logs                          |
| `npm run db:down`             | Explain that your own MySQL server is not managed by this starter      |
| `npm run doctor`              | Check config, database connection, auth tables, and AI files          |
| `npm run db:generate`         | Generate migration SQL after a schema edit                            |
| `npm run db:migrate`          | Create the database if needed and apply committed migrations          |
| `npm run role:set`            | Grant a role: `npm run role:set -- you@example.com admin`             |
| `npm run db:studio`           | Inspect the database with Drizzle Studio                              |
| `npm run check`               | Lint, typecheck, and unit tests                                       |
| `npm run build` / `npm start` | Build and serve the production app                                    |
| `npm test`                    | Run unit tests                                                        |
| `npm run test:e2e`            | Run browser tests                                                     |
| `npm run format`              | Format source and docs                                                |

Browser tests use port **3101**; first run `npx playwright install chromium` and `npm run build`.

## Customize and extend

- Identity: `starter.config.json` and `src/config/site.ts`.
- Your first feature: `src/app/(protected)/app/page.tsx`.
- UI tokens: `src/app/globals.css`.
- Tables: `src/db/schema/` (export tables from `index.ts`); use `mysqlTable`, MySQL booleans, and `datetime`/`timestamp`.
- Add UI primitives: `npx shadcn@4.21.0 add dialog`.
- Create another MySQL derivative: `npm run create:variant -- dashboard ../my-dashboard`.

See [architecture](docs/architecture.md), [derivatives](docs/derivatives.md), [prompts](docs/prompts.md), and [changes from SQLite](docs/variant.md).

## Hosting

Use a Node.js-compatible host and a persistent MySQL service. Set private `DATABASE_URL`, `BETTER_AUTH_SECRET`, and public `BETTER_AUTH_URL` settings. Apply migrations once per release, then build and start. For serverless or multiple instances, use an appropriate connection pooler and connection limits. See [deployment](docs/deployment.md).

For container hosts, `Dockerfile` builds the app (`docker build -t my-app .`) and a release migration job (`docker build --target migrator -t my-app-migrate .`). It is for production only; local development uses `npm run dev` with your local MySQL server.

Email verification, password recovery email, social login, billing, and AI provider calls are not configured. Add only the services your product needs.

## Troubleshooting

- **MySQL not reachable:** start your server (for example the XAMPP control panel → Start MySQL), then run setup again.
- **Credentials rejected:** check `MYSQL_USER` / `MYSQL_PASSWORD` in `.env.local`.
- **The database does not exist:** run `npm run db:migrate`; it creates the database if the user is allowed to.
- **App port changed:** set `BETTER_AUTH_URL=http://localhost:3001` in `.env.local`, then run `npm run dev -- --port 3001`.
- **Missing auth tables:** run `npm run db:migrate`.
- **Connection fails:** run `npm run doctor`. Check the host, port, and credentials. Connection strings are kept out of diagnostic output.

MIT. See [LICENSE](LICENSE) and [third-party notices](THIRD_PARTY_NOTICES.md).
