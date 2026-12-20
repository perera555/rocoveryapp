# ACCOUNTRESCUE AI — Recover. Protect. Secure.

A legitimate account-recovery **assistance** platform. It guides owners through each
platform's **official** recovery process. It never collects passwords/codes, never
intercepts verification messages, never accesses accounts you don't control, and never
bypasses platform authentication. Only the platform can approve a recovery.

Stack: Next.js 16 · React 19 · TypeScript · Tailwind 4 · Prisma 7 · PostgreSQL (Neon) · PWA.

---

## Features that work with no database
These run entirely in the browser using the rules engine:
- **Facebook Recovery workspace** — assessment, personalised plan, EN/SI/TA appeal letters.
- **Smart Email Investigation** — assessment + plan for any supported platform.
- **AI Recovery Assistant** — rules-based, multilingual.
- Platform Directory, Security Centre.

## Features that need a database
Register/login, **Save as case**, case tracking, progress, reports, vault, admin.
If you see *"Is the database connected?"* it means these steps aren't done yet:

### 1. Get a PostgreSQL database (free)
Easiest: create a free project at https://neon.tech and copy the connection string.
(Or run any local Postgres.)

### 2. Configure `.env`
Copy `.env.example` to `.env` and set:
```
DATABASE_URL="postgresql://USER:PASSWORD@HOST/DB?sslmode=require"
DIRECT_URL="postgresql://USER:PASSWORD@HOST/DB?sslmode=require"
SESSION_SECRET="<32+ random chars — run: openssl rand -base64 48>"
```

### 3. Create the tables and seed platforms
```
npm run db:migrate   # applies prisma/migrations
npm run db:seed      # fills the Platform Directory
```

### 4. Run it
```
npm install
npm run dev          # http://localhost:3000
```

---

## Scripts
| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm test` | Recovery-engine test suite (22 tests) |
| `npm run db:migrate` | Apply migrations (`prisma migrate deploy`) |
| `npm run db:seed` | Seed the platform directory |

## Deploy (Vercel + Neon)
Set the same env vars in Vercel, run `npm run db:migrate` against Neon, deploy.

## Make yourself an admin
After registering, in your database set your user's `role` to `ADMIN`
(`UPDATE "User" SET role='ADMIN' WHERE email='you@example.com';`). Then the Admin
Dashboard link appears in Settings.

See `PROGRESS.md` for the full completed/remaining breakdown.
