# Architecture

GroundOps is a **modular monolith**: one Next.js application backed by one PostgreSQL database, organized
into domain modules with clear boundaries. The full product specification lives in
[`docs/spec/groundops-spec.md`](spec/groundops-spec.md) and is the source of truth.

## Repository layout

```text
apps/
  web/                 Next.js 16 App Router app (UI, server actions, route handlers)
packages/
  database/            Drizzle schema, client factory and migration runner
  shared/              Framework-agnostic types, errors and utilities
drizzle/migrations/    Generated SQL migrations (committed)
docker/                Dockerfile and Postgres init scripts
docs/                  Architecture, development and self-hosting guides
tests/
  integration/         Integration test setup (real PostgreSQL)
  e2e/                 Playwright end-to-end tests
```

Packages are consumed as TypeScript source (`transpilePackages`), so there is no separate build step.
More packages (`auth`, `permissions`, `validation`, `email`) are added as their phases land.

## Principles

- **Multi-tenant by default.** Organization is the tenant boundary. Every organization-owned row carries
  `organization_id`, and every server operation verifies membership and permission before touching it.
- **Authorization on the server.** UI visibility is never the security boundary.
- **Validate at the edge.** All external input is parsed with Zod.
- **UTC storage.** Timestamps are `timestamptz`; event timezones are stored as IANA names.
- **Add services only when needed.** Redis/BullMQ, S3-compatible storage and similar services are introduced
  by the module that needs them.

## Next.js notes

This repo uses Next.js 16. Read `node_modules/next/dist/docs` before relying on older conventions — for
example, request interception lives in `proxy.ts`, not `middleware.ts`.
