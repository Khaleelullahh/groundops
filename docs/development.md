# Development guide

## Prerequisites

- Node.js 22+
- pnpm (via `corepack enable`)
- Docker with Compose

## First run

```bash
corepack enable
pnpm install
cp .env.example .env
docker compose up -d        # PostgreSQL :5432, Mailpit SMTP :1025 / UI :8025
pnpm db:migrate
pnpm dev                    # http://localhost:3000
```

`GET /api/health` reports application and database status.

## Commands

| Command                     | Purpose                                    |
| --------------------------- | ------------------------------------------ |
| `pnpm dev`                  | Start the web app in development mode      |
| `pnpm build` / `pnpm start` | Production build / serve                   |
| `pnpm lint`                 | ESLint across the workspace                |
| `pnpm format`               | Prettier (`format:check` in CI)            |
| `pnpm typecheck`            | `tsc --noEmit` in every package            |
| `pnpm test`                 | Vitest unit + integration tests            |
| `pnpm test:e2e`             | Playwright (expects `pnpm build` first)    |
| `pnpm db:generate`          | Generate a migration from schema changes   |
| `pnpm db:migrate`           | Apply pending migrations to `DATABASE_URL` |
| `pnpm db:studio`            | Drizzle Studio                             |

Integration tests (`*.integration.test.ts`) run against `TEST_DATABASE_URL`; docker compose creates the
`groundops_test` database on first start. Run only unit tests with `pnpm test --project unit`.

## Environment variables

Variables are validated at startup in `apps/web/src/env.ts`; the app refuses to start with a list of every
invalid value. See `.env.example` for the full list.

`BETTER_AUTH_SECRET` is required in production (`openssl rand -base64 32`); development falls back to a fixed
insecure value. Emails (verification, password reset, invitations) go to Mailpit at http://localhost:8025.
Without `SMTP_HOST` they are printed to the server log instead.

## Database changes

1. Edit the schema in `packages/database/src/schema`.
2. `pnpm db:generate --name <change>` and review the SQL in `drizzle/migrations`.
3. `pnpm db:migrate`.

Migrations are forward-only. To roll back, write a new migration that reverts the change, and restore from
backup for destructive changes.
