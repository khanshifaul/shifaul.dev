# Deployment

One repository, both parts on Vercel:

| Part | Provider | Root | Domain |
|---|---|---|---|
| API | Vercel (NestJS `NodeAdapter` on `node:http`) | `apps/api` | `backend.shifaul.dev` |
| Web | Vercel (Next.js) | `apps/web` | `shifaul.dev` |

## Vercel — API

Create a Vercel project for the API (or use repo-based linking). In
**Settings → Build & Development**:

| Setting | Value |
|---|---|
| Repository | `khanshifaul/shifaul.dev` |
| Root Directory | `apps/api` |
| Framework Preset | NestJS |
| Install Command | `cd ../.. && bun install` |
| Build Command | *(leave empty — `@vercel/nestjs` detects `src/main.ts`)* |
| Include source files outside the Root Directory | enabled |

`apps/api/vercel.json` encodes the NestJS framework preset and monorepo install
command. The
default export in `apps/api/src/main.ts` is the Vercel Function handler: it
initializes the Nest app once per warm instance and routes native `node:http`
requests through `@nestjs/platform-node`'s `NodeAdapter` router. Local
`bootstrap()` still calls `app.listen(PORT)` when `VERCEL` is not set.

Runtime requirements:

- Node.js `24.x` (set in `apps/api/package.json` `engines`).
- `NODE_OPTIONS=--experimental-require-module` (Vercel runs on AWS Lambda,
  which disables `require(esm)` by default; NestJS 12 packages are ESM-only).
- No Express/`@nestjs/platform-express`, Multer from `@nestjs/platform-node`.
- No file log transports on Vercel (`LOG_FILE` defaults to `false`; logs go to
  Vercel Runtime Logs). Set `LOG_FILE=true` only if a writable directory is
  available.
- `@nestjs/schedule` / the Render keep-alive cron are removed. Use
  [Vercel Schedules](https://vercel.com/docs/schedules) for scheduled work.
- `ServeStaticModule` for `uploads/` is removed; files live in Cloudflare R2.

### Environment variables

Copy every variable from the old Render dashboard (`DATABASE_URL`,
`JWT_SECRET`, OAuth credentials, R2, Telegram, AI keys, SMTP, …). Project URLs:

```dotenv
FRONTEND_URL=https://shifaul.dev
BACKEND_URL=https://backend.shifaul.dev
CORS_ORIGIN=https://shifaul.dev,https://www.shifaul.dev,https://backend.shifaul.dev
HTTPS_ENABLED=true
SWAGGER_ENABLED=true
```

Additional serverless settings:

- `DATABASE_URL` should be a pooled connection string (PgBouncer / Neon pooler /
  Supabase pooler). `DATABASE_POOL_MAX` defaults to `1` on Vercel (`10`
  elsewhere) to avoid exhausting connections across function instances.
- `LOG_FILE` defaults to `false` on Vercel. Do not enable it unless needed.
- `VERCEL` is injected by the platform; do not set it yourself.

The `backend-shifaul-dev` project is already configured with the GitHub repo
connected (production branch `main`), Root Directory `apps/api`, Node.js
`24.x`, Fluid compute, `NODE_OPTIONS=--experimental-require-module`, and the
environment variables above in Production.

### Database migrations

Migrations are not run during the Vercel build. Run them from a machine with
production `DATABASE_URL`:

```bash
cd apps/api
bunx prisma migrate deploy
```

### Verify

```bash
curl -fsS https://backend.shifaul.dev/api/health
curl -fsS https://backend.shifaul.dev/api/projects/public/projects | head
# Swagger: https://backend.shifaul.dev/api/docs
```

Attach the custom domain `backend.shifaul.dev` to the API Vercel project.
`NEXT_PUBLIC_API_URL` on the web project stays
`https://backend.shifaul.dev/api`; no web changes are required.

Vercel Functions have a 250 MB uncompressed bundle limit. If the build reports
an oversized function, remove unused runtime dependencies or use larger
function bundles if the account supports them.

### Rollback

The previous Render configuration is in git history (`render.yaml` and the
prior `DEPLOY.md`). Keep the Render service running until `/api/health`,
authentication, contact form, Telegram notifications, and AI chat have been
verified on Vercel, then delete it.

## Vercel — web

**Settings → Git / Build & Development**

| Setting | Value |
|---|---|
| Repository | `khanshifaul/shifaul.dev` |
| Root Directory | `apps/web` |
| Install Command | `cd ../.. && bun install` |
| Build Command | `bun run build` |
| Framework Preset | Next.js |
| Include source files outside the Root Directory | enabled |

Keep `NEXT_PUBLIC_API_URL` unchanged (production: `https://backend.shifaul.dev/api`).
Do **not** add an `/api/*` rewrite: the web app owns `/api/projects` and
`/api/sitemap/*`.

Rollback: promote the previous production deployment.

## Cutover order

1. Create the API Vercel project (`apps/api` root), copy env vars, attach
   `backend.shifaul.dev`, and deploy. Verify `/api/health` and a public endpoint.
2. Verify sign-in, OAuth callbacks, `/admin`, `/blog`, `/portfolio`, contact form,
   Telegram notifications, and AI chat against the Vercel API.
3. Web app needs no redeploy if `NEXT_PUBLIC_API_URL` is unchanged.
4. Delete the Render service once stable.
