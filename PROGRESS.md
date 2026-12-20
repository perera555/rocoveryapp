# ACCOUNTRESCUE AI — Progress Report

**Tagline:** Recover. Protect. Secure.
**Stack:** Next.js 16.5.3 (App Router, Turbopack, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 7 · PostgreSQL (Neon) · Vercel-ready · PWA.

A legitimate account-recovery **assistance** platform. It guides owners through each
platform's **official** recovery process. It never collects passwords/codes, never
intercepts verification messages, never accesses accounts the user doesn't control,
and never bypasses platform authentication. Only the platform can approve a recovery.

---

## ✅ Completed work

### Foundation & tooling
- Inspected existing project; preserved the Next.js 16 setup and conventions.
- Pinned Prisma CLI + client to **stable v7** (rejected the pre-release v8 RC for production).
- Adapted to Prisma 7 breaking changes: driver adapter (`@prisma/adapter-pg`),
  `prisma.config.ts` (URLs no longer live in `schema.prisma`), `.env` loaded via `process.loadEnvFile()`.
- Dependencies (all free, no paid AI keys): `@prisma/client`, `@prisma/adapter-pg`, `pg`,
  `bcryptjs`, `zod`, `jose`, dev: `prisma`, `tsx`.

### Database (Prisma + PostgreSQL)
- Full schema with **all 24 required models** + supporting models (Session, VerificationToken),
  enums, relations, constraints, indexes, timestamps. `prisma/schema.prisma`.
- Initial migration generated offline: `prisma/migrations/0001_init/migration.sql` (467 lines).
- Prisma client generates cleanly.

### Recovery engine (pure, rules-based — the testable core)
- `lib/recovery/engine.ts` — assessment + personalised plan generator; next-action recommender;
  masked-email comparison for **unknown recovery-email detection**.
- `lib/recovery/appeals.ts` — appeal generator in **English, Sinhala, Tamil**, all 5 scenarios.
- `lib/recovery/assistant.ts` — rules-based conversational classifier (EN/SI/TA).
- `lib/recovery/links.ts` — official recovery URLs for 13 platforms (real, public links only).
- **22 automated tests pass** (`npm test`) covering the owner's exact case + all 14 required scenarios.

### Authentication & security
- Register / login / logout with bcrypt hashing (cost 12), zod validation.
- Session management: signed JWT (jose) in httpOnly+secure+sameSite cookie, backed by
  revocable `Session` rows. Role-based fields (`Role`, `Plan`).
- Audit logging on auth events; email-verification token issued on signup.
- Data export (`/api/account/export`) and account deletion (`/api/account/delete`, cascade).

### UI (dark navy & gold, responsive, PWA)
- Landing page, login, register.
- Dashboard shell with **all 13 nav items** — no dead links.
- **Facebook Recovery workspace** (priority deliverable) — full investigation → assessment
  (verified/reported/unknown badges) → personalised plan with progress → appeal generator
  (copy/download, 3 languages). Pre-loaded with the owner's situation, fully editable.
- Smart Email Investigation (multi-platform), AI Assistant (chat), Platform Directory,
  Security Centre, My Cases, Progress, Evidence Vault, Reports, Notifications, Settings.
- PWA manifest + icon + theme colour.

### Build & tests
- `npm run build` ✓ (24 routes; DB pages partial-prerender via Suspense under Cache Components).
- `npm test` ✓ (22/22).

---

## 🚧 Remaining / future phases
- **DB-live wiring**: "Save case" from the workspaces into `RecoveryCase` (API scaffold pending);
  needs a real `DATABASE_URL` (Neon) to exercise end-to-end.
- **Evidence Vault uploads**: encrypted file storage (schema + `EVIDENCE_ENC_KEY` ready; upload
  endpoint + private blob storage to be added).
- **OAuth email investigation**: authorised Gmail/Microsoft read-only scopes (env placeholders ready).
- **Admin dashboard** (Section 13) and **subscriptions/payments** (Sections 8/15) — schema ready,
  UI/endpoints pending.
- **Platform recovery modules** beyond Facebook — data layer (`Platform`/`RecoveryGuide`/`RecoveryScenario`)
  and seed script.
- Rate limiting, CSRF tokens on state-changing POSTs, security headers hardening.

---

## 🧩 Errors encountered & fixed
- Prisma 8 RC was installed by default → pinned to stable v7.
- Prisma 7 removed `datasource.url` → moved to `prisma.config.ts` + driver adapter.
- Prisma 7 config doesn't auto-load `.env` → `process.loadEnvFile()`.
- `migrate diff` flag renamed `--to-schema-datamodel` → `--to-schema`.
- Test `.ts` import extensions failed `tsc` → dropped extensions, run via `tsx`.

## 🗄️ Database changes
- New schema + initial migration `0001_init`. Deploy with `npm run db:migrate` against Neon.

## 🚀 Deployment requirements
1. Create a Neon PostgreSQL database; set `DATABASE_URL` (and `DIRECT_URL`).
2. Set `SESSION_SECRET` (32+ random chars) and `EVIDENCE_ENC_KEY`.
3. `npm run db:migrate` to apply migrations.
4. Deploy to Vercel. See `.env.example` for all variables.
