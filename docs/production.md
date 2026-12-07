# Production deploy (Vercel)

Vercel sets `NODE_ENV=production` for Production deployments. Next.js then serves generic error UI (no React stack traces to clients). This app also ships `error.tsx` / `global-error.tsx` that never render `error.stack` or secrets.

## Required Vercel environment variables

Set these under **Project → Settings → Environment Variables** for **Production** (and Preview if you use PR previews):

| Key | Required | Notes |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon pooled URL with `sslmode=require` |
| `AUTH_SECRET` | Yes | Long random secret (`openssl rand -base64 32`) |
| `NEXTAUTH_SECRET` | Recommended | Same value as `AUTH_SECRET` (compat alias) |
| `AUTH_URL` | Yes | Exact public origin, e.g. `https://job-application-tracker-….vercel.app` |
| `NEXTAUTH_URL` | Recommended | Same as `AUTH_URL` |

After changing env vars, **redeploy** Production so the new values are picked up.

### Neon password rotation

If a Neon password was pasted into chat or a ticket, **rotate it in the Neon console**, update `DATABASE_URL` in Vercel, and redeploy.

## Continuous deploy

1. In Vercel: **Project → Settings → Git** — confirm the GitHub repo is connected and **Production Branch** is `main`.
2. **Root Directory** should be empty / `.` (this app’s `package.json` is at the repo root).
3. Framework Preset: **Next.js**. Build command can stay default; `package.json` already runs `prisma generate` via `postinstall` / `build`.
4. Pushing to `main` should create a new Production deployment automatically.

## Confirm the live hostname is not a platform 404

A response body like `NOT_FOUND` with header `x-vercel-error: NOT_FOUND` (plain text) means **Vercel has no deployment serving that domain** — it is not an in-app Next.js 404.

Checklist:

1. **Deployments** → open the latest **Production** deployment from `main`.
2. Status must be **Ready** (green). If **Error**, open build logs (often missing env or install failure).
3. **Domains** → confirm `job-application-tracker-indol-two.vercel.app` (or your domain) is assigned to this project and points at the Production deployment.
4. Visit `/api/health` on that host. A JSON `{ "ok": true, … }` proves the Next app is serving. Presence flags show whether env vars are visible to the runtime (values are never returned).

## Rollback

1. Vercel → **Deployments**.
2. Find the last known-good Production deployment.
3. **⋯ → Promote to Production** (or Redeploy that deployment).
4. Confirm the domain still maps to Production and re-check `/api/health`.

## Database migrations on Production

App deploys do not automatically run migrations. Against Neon, run from a trusted machine:

```bash
npx prisma migrate deploy
```

with Production `DATABASE_URL` set locally (never commit it).
