# Architecture

GroundOps is a **modular monolith**: one Next.js application backed by one PostgreSQL database, organized
into domain modules with clear boundaries. The full product specification lives in
[`docs/spec/groundops-spec.md`](spec/groundops-spec.md) and is the source of truth.

## Repository layout

```text
apps/
  web/                 Next.js 16 App Router app (UI, server actions, route handlers)
packages/
  auth/                Better Auth configuration (identity, sessions, email verification, password reset)
  database/            Drizzle schema, client factory, migration runner and role/permission seeds
  email/               SMTP mailer and transactional email templates
  organizations/       Organizations, members, invitations and audit log services
  permissions/         Permission keys and the reusable `authorize()` service
  shared/              Framework-agnostic types, errors and utilities
  validation/          Zod schemas shared by the UI and services
drizzle/migrations/    Generated SQL migrations (committed)
docker/                Dockerfile and Postgres init scripts
docs/                  Architecture, development and self-hosting guides
tests/
  integration/         Integration test setup (real PostgreSQL)
  e2e/                 Playwright end-to-end tests
```

Packages are consumed as TypeScript source (`transpilePackages`), so there is no separate build step.

## Principles

- **Multi-tenant by default.** Organization is the tenant boundary. Every organization-owned row carries
  `organization_id`, and every server operation verifies membership and permission before touching it.
- **Authorization on the server.** UI visibility is never the security boundary.
- **Validate at the edge.** All external input is parsed with Zod.
- **UTC storage.** Timestamps are `timestamptz`; event timezones are stored as IANA names.
- **Add services only when needed.** Redis/BullMQ, S3-compatible storage and similar services are introduced
  by the module that needs them.

## Identity, tenancy and authorization

- **Identity** (users, sessions, accounts, verification tokens) is owned by Better Auth. Email verification
  is required before sign-in; password resets revoke existing sessions.
- **Tenancy** is owned by the application: `organizations`, `organization_members`, `roles`, `permissions`,
  `role_permissions`, `invitations` and `audit_logs`. Better Auth's organization plugin is not used, because
  roles must be table-backed and invitation tokens must never be stored in plain text.
- **Roles are data.** The nine system roles and their permission keys are defined in
  `packages/database/src/seed/access-control.ts` and synced on every `pnpm db:migrate`. Code checks
  permission keys (`members.manage`), never role names.
- **Every organization-scoped operation** calls `authorize(db, actor, organization, permission)` from
  `@groundops/permissions`. It resolves an active membership in a non-deleted organization and throws
  `NOT_FOUND` when there is none (so other tenants' organizations are indistinguishable from missing ones),
  or `FORBIDDEN` when the permission is missing. Child records are then always queried with the resolved
  `organization_id`.
- **Database guards** add defense in depth: triggers prevent assigning another organization's custom role,
  and `audit_logs` rejects `UPDATE`, `DELETE` and `TRUNCATE`.
- **Invitations** store only a SHA-256 hash of a 256-bit random token. They expire after seven days and can
  only be accepted by a signed-in user whose verified email matches.
- `proxy.ts` only does an optimistic session-cookie redirect. Pages, server actions and route handlers
  perform the authoritative checks.

## Next.js notes

This repo uses Next.js 16. Read `node_modules/next/dist/docs` before relying on older conventions — for
example, request interception lives in `proxy.ts`, not `middleware.ts`.
