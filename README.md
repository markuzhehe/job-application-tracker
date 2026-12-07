# Job Application Tracker

Next.js App Router + TypeScript app for tracking job applications, companies, contacts, and interview logs. Data lives in PostgreSQL (Neon-ready) via Prisma. Auth uses Auth.js (NextAuth) credentials with bcrypt-hashed passwords.

## Stack

- Next.js (App Router) + TypeScript
- Prisma ORM + PostgreSQL (`DATABASE_URL`)
- Auth.js credentials provider (`bcryptjs`)
- Deploy target: Vercel (see Production below)

## Domain notes

Normalized models: `users`, `companies`, `contacts`, `applications`, `interview_logs`.

Application status enum (exact labels):

`Draft → Applied → Screening → Interviewing → Offer → Accepted | Rejected | Withdrawn`

**Application uniqueness:** `UNIQUE(user_id, company_id, role_title)`. `company_id` points at a **user-owned** `companies` row, so company identity is per-user (not a global company directory).

Every domain row includes `user_id`. Server actions and list queries filter by the session user.

## Local setup

1. Copy env template and fill values:

   ```bash
   cp .env.example .env
   ```

2. Set `DATABASE_URL` to your Neon connection string (pooled URL with `sslmode=require` is recommended).

3. Set `AUTH_SECRET` / `NEXTAUTH_SECRET` to a long random value.

4. Install and migrate:

   ```bash
   npm install
   npx prisma migrate deploy
   npx prisma generate
   ```

5. Run the app:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000), register, then manage Applications / Companies / Contacts. Advance application status from each application’s detail page.

### Useful scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run build` | Production build |
| `npm run lint` | ESLint |
| `npm run db:migrate` | Apply migrations (`prisma migrate deploy`) |
| `npm run db:generate` | Generate Prisma Client |
| `npm run db:studio` | Prisma Studio |

## Production (Vercel)

Full checklist: [`docs/production.md`](docs/production.md).

**Env vars (Production):** `DATABASE_URL`, `AUTH_SECRET` (and `NEXTAUTH_SECRET`), `AUTH_URL` / `NEXTAUTH_URL` set to the public `https://…vercel.app` origin. Vercel sets `NODE_ENV=production` (no DEBUG-style client stack traces).

**Continuous deploy:** connect the GitHub repo with Production Branch `main`, Root Directory `.`, Framework Next.js. Push to `main` → new Production deployment.

**If the site returns plain-text `NOT_FOUND` / `x-vercel-error: NOT_FOUND`:** that is a Vercel platform miss (no deployment serving the domain), not an in-app route 404. Confirm Deployments → latest Production from `main` is **Ready**, Domains maps the hostname to that project, then hit `/api/health`.

**Rollback:** Deployments → prior good deployment → Promote to Production.

Do not commit real secrets. `.env` is gitignored; only `.env.example` is tracked. Rotate the Neon password if it was shared in chat.

## Status workflow

Server actions enforce a strict forward path (no skips):

`Draft → Applied → Screening → Interviewing → Offer → Accepted | Rejected | Withdrawn`

- Moving to **Applied** requires `applied_at`
- **Accepted**, **Rejected**, and **Withdrawn** are terminal (no further moves)
- Illegal transitions return clear validation errors even if forced outside the UI

Logic lives in `src/lib/status-workflow.ts` and `transitionApplicationStatusAction`.

## Interview logs & metrics

- Log interviews from an application detail page (`createInterviewLogAction`).
- Create + optional status advance run in a Prisma interactive `$transaction` that locks the owned `applications` row with parameterized `SELECT … FOR UPDATE`.
- Dashboard metrics (`src/lib/metrics.ts`) use Prisma `groupBy` / `findMany` only: counts per status and average days from `applied_at` to the first interview log.
