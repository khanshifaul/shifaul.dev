# shifaul.dev

Monorepo for shifaul.dev: a Next.js frontend, a NestJS API, and a separate MCP server, deployed independently
(Vercel for web + API, Cloudflare Workers for MCP) from one repository and one Bun lockfile.

```
apps/
├── api/   NestJS 12 + Prisma 7 (`NodeAdapter` on node:http), local :4000, Swagger at /api/docs
├── web/   Next.js 16 (App Router), listens on :3000
└── mcp/   @shifaul/mcp Cloudflare Worker MCP server (Streamable HTTP, stateless)
```

## Prerequisites

- [Bun](https://bun.sh) 1.4+
- PostgreSQL reachable through `DATABASE_URL` (for the API)
- Bun 1.4+ locally; Node.js 24.x runs the API on Vercel

## Install

```bash
bun install
```

One lockfile lives at the repo root. Do not add `bun.lock` files inside `apps/*`.

## Environment

```bash
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
```

Fill `DATABASE_URL`, `JWT_SECRET`, OAuth/R2/AI values as needed. The web app reads
`NEXT_PUBLIC_API_URL` (defaults to `http://localhost:4000/api`).

## Database

```bash
bun run db:generate     # Prisma client -> apps/api/prisma/generated
bun run db:migrate      # dev migrations
bun run db:seed         # seed data
bun run db:studio       # Prisma Studio
```

## Develop

```bash
bun run dev             # API + web in parallel
bun run dev:api         # API only (:4000, watch mode)
bun run dev:web         # web only (:3000)
```

Open http://localhost:3000. API health is http://localhost:4000/api/health.

## Build and test

```bash
bun run build           # both workspaces
bun run build:api
bun run build:web
bun run test            # API Jest suite
bun run test:e2e        # API e2e (needs a running API/DB)
bun run lint
```

The API Jest suite sets `NODE_OPTIONS=--experimental-vm-modules` so Jest 30 can load NestJS 12's
ESM-only packages.

## Deploy

Vercel runs `apps/web` and `apps/api` as separate projects. Commands, env names, and
rollback steps are in [DEPLOY.md](DEPLOY.md).

## Notes

- `apps/api/prisma/generated/` is committed today; `bun run db:generate` refreshes it.
- Agent-office tooling (`.agents/`) lives at the repo root, matching the layout used
  by the other projects in `~/Projects`.
- Migration rationale: [docs/plans/2026-10-24-monorepo-migration.md](docs/plans/2026-10-24-monorepo-migration.md).



## MCP server

`apps/mcp` (`@shifaul/mcp`) is a Cloudflare Worker MCP server for shifaul.dev (recommended deploy target: `mcp.shifaul.dev` on Cloudflare Workers, free tier friendly). It uses the Agents SDK `createMcpHandler` (stateless Streamable HTTP).

```bash
cd apps/mcp
bun install
bun run dev   # wrangler dev, MCP at http://localhost:8788/mcp (port may vary), health: /health
# deploy: bun run deploy (wrangler deploy)
```

Configure upstream/API and site vars in `apps/mcp/wrangler.jsonc`; set `MCP_HTTP_AUTH_TOKEN` as a Wrangler secret for public deployments. v1 tools: `get_profile`, `search_projects`, `get_project`, `search_blog_posts`, `get_blog_post`, `submit_contact_message` (real send, requires `confirm_send=true`). See `apps/mcp/README.md`.
