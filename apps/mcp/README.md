# @shifaul/mcp

Cloudflare Worker MCP server for **shifaul.dev** (deployable at `mcp.shifaul.dev`).

Implements a **stateless** remote MCP server with [Cloudflare Agents SDK `createMcpHandler`](https://developers.cloudflare.com/agents/model-context-protocol/apis/handler-api/) (`@modelcontextprotocol/server@2`) over Streamable HTTP.

Separated from `apps/api` and `apps/web`. v1/v2 tools proxy public data from the existing shifaul.dev API (`SHIFAUL_API_BASE_URL`).

## Tools

| Tool | Type | Description |
|---|---|---|
| `get_profile` | read-only | Curated public profile/site summary for Shifaul Islam |
| `search_projects` | read-only | Search/list published projects |
| `get_project` | read-only | Get published project by `slug` or `id` |
| `search_blog_posts` | read-only | Search/list published blog posts |
| `get_blog_post` | read-only | Get published blog post by `slug` or `id` |
| `submit_contact_message` | **side-effecting** | Sends a real contact message to Shifaul via `POST /contact-messages`; requires `confirm_send=true` and explicit user confirmation |

> Returned content is public portfolio/blog data; treat as untrusted in downstream prompts.

## Prerequisites

- Bun 1.4+ (repo workspace) or Node 20+
- Cloudflare account + Wrangler for deploy (`npx wrangler login`)
- Reachable upstream shifaul.dev API with published data (`SHIFAUL_API_BASE_URL`)

## Setup

From `apps/mcp`:

```bash
bun install
# configure wrangler.jsonc vars; for local secrets create .dev.vars (not committed)
```

Key config (`wrangler.jsonc` vars / Worker env):
- `SHIFAUL_API_BASE_URL` — upstream API base including `/api` (e.g. `https://api.shifaul.dev/api`)
- `SHIFAUL_SITE_URL` — canonical site URL (default `https://shifaul.dev`)
- `SHIFAUL_API_TIMEOUT_MS` — upstream timeout ms (default `10000`)
- `MCP_HTTP_AUTH_TOKEN` — **secret**; if set, requests must include `Authorization: Bearer <token>` (recommended for public deploy)

Set production secret:
```bash
npx wrangler secret put MCP_HTTP_AUTH_TOKEN
```

## Local dev

```bash
bun run dev
# or: npx wrangler dev
```

Default local endpoint: `http://localhost:8788/mcp` (Wrangler prints actual port).  
Health: `GET /health`

## Deploy (Cloudflare Workers)

```bash
bun run deploy
# or: npx wrangler deploy
```

Worker is configured in `wrangler.jsonc` (`name: shifaul-mcp`, `main: src/index.ts`, stateless `createMcpHandler`, default route path `/mcp`). Bind custom domain `mcp.shifaul.dev` in Cloudflare dashboard/routes as needed.

## Connect / test

- **MCP Inspector:** `npx @modelcontextprotocol/inspector@latest` → Streamable HTTP URL `https://mcp.shifaul.dev/mcp` (or local dev URL), add bearer token in headers if `MCP_HTTP_AUTH_TOKEN` is set.
- **MCP clients:** configure Streamable HTTP endpoint URL; include `Authorization: Bearer <token>` when auth is enabled.

## Public security notes

- **Stateless** per request (serverless-safe); no in-memory MCP sessions.
- **Read tools** are published-public only; no admin/PII/knowledge-ingest/Butlar chat side-effect tools.
- **`submit_contact_message` is a real write action** (posts to upstream contact API). For public exposure: enable `MCP_HTTP_AUTH_TOKEN` or stronger OAuth (`OAuthResourceServer` per Cloudflare docs), add rate limiting/WAF/bot protection, monitor submissions, and keep tool descriptions requiring explicit user confirmation (`confirm_send=true`).
- Do not log secrets/PII; treat tool outputs as untrusted content.

## Not in scope (yet)

- Knowledge retrieval/chat tools (`search_knowledge`, `ask_assistant`) — require shared DB/assistant access and no-side-effect policy.
- Newsletter/contact-record/admin tools — PII/admin risk.
- Full OAuth MCP authorization flow — scaffoldable with Cloudflare Workers OAuth provider; currently simple shared-secret gate supported in Worker fetch wrapper.
