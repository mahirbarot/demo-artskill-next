<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Has Art Skill — Creative Agency App

Next.js full-stack app for project intake, admin dashboard, and Supabase-backed persistence. Deploys as a single app on Vercel (frontend + API routes).

## Prerequisites

- Node.js 18+
- [Supabase](https://supabase.com) project (required for production)

## 1. Install & configure

```bash
npm install
cp .env.example .env
```

Edit `.env` with your credentials. Default admin login: `admin` / `password123`

## 2. Set up Supabase (production database)

1. Create a project at [supabase.com](https://supabase.com)
2. Open **SQL Editor** and run both migrations:
   - `supabase/migrations/20260628140000_init_schema.sql`
   - `supabase/migrations/20260628160000_audit_logs.sql`
3. Copy from **Project Settings → API**:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY` (server only — never expose to the browser)

This creates:
- `projects` table with RLS enabled (no public access)
- `app_settings` table for business info
- `audit_logs` table for server-side event logging
- `project-files` private storage bucket (10 MB limit)

All database access goes through Next.js API routes using the service role key.

## 3. Run locally

**Development:**
```bash
npm run dev
```

**Production build:**
```bash
npm run build
npm start
```

Open [http://localhost:3000](http://localhost:3000)

## 4. Deploy to Vercel

1. Push the repo to GitHub and import it in [Vercel](https://vercel.com)
2. Framework preset: **Next.js** (auto-detected)
3. Add environment variables in Vercel project settings:
   - `SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `JWT_SECRET`
   - `ADMIN_USERNAME`
   - `ADMIN_PASSWORD`
4. Deploy — no custom rewrites or separate API server needed

Routes like `/admin` and `/api/projects` work out of the box.

## App routes

| Route | Description |
|-------|-------------|
| `/` | Landing page |
| `/services` | Service catalog |
| `/about` | About page |
| `/contact` | Contact page |
| `/submit-project` | Project intake form (uploads to Supabase Storage) |
| `/admin` | Admin dashboard (login required) |

## API routes

| Route | Methods | Description |
|-------|---------|-------------|
| `/api/projects` | GET, POST | List / submit projects |
| `/api/projects/[id]` | PUT, DELETE | Update / delete project |
| `/api/projects/[id]/file` | GET | Signed download URL |
| `/api/settings` | GET, PUT | Business settings |
| `/api/auth/login` | POST | Admin login |
| `/api/auth/logout` | POST | Admin logout |
| `/api/auth/status` | GET | Session check |
| `/api/admin/logs` | GET | Download audit logs |

## Security notes

- Client data is stored in Supabase Postgres with RLS enabled and no public policies
- File uploads go to a private Supabase Storage bucket
- Admin downloads use short-lived signed URLs (auth required)
- Events are logged to Supabase `audit_logs` in production (local `logs/server.log` in dev)
- Download logs from Admin → Settings
- The service role key must only exist on the server (Vercel env vars, never in frontend code)
- Change default admin credentials before deploying

## Fallback mode

If Supabase env vars are missing, the app falls back to local JSON files (`projects-db.json`). This is for local development only — not suitable for production hosting.
