# GroundOps

**The open-source operating system for developer communities.**

GroundOps helps communities manage members, events, registrations, QR check-in, programs, partnerships,
analytics and impact reporting in one self-hostable workspace.

> Status: early development. The foundation, authentication, organizations, roles and invitations are in
> place; community CRM is next. See the [product specification](docs/spec/groundops-spec.md) for the roadmap.

## Stack

Next.js 16 (App Router) · TypeScript (strict) · PostgreSQL · Drizzle ORM · Better Auth · Tailwind CSS ·
shadcn/ui · Zod · Vitest · Playwright · Docker

## Quick start

```bash
corepack enable && pnpm install
cp .env.example .env
docker compose up -d
pnpm db:migrate
pnpm dev
```

Open http://localhost:3000. Development email is captured by Mailpit at http://localhost:8025.

## Documentation

- [Development guide](docs/development.md)
- [Architecture](docs/architecture.md)
- [Product specification](docs/spec/groundops-spec.md)

## License

[Apache License 2.0](LICENSE)
