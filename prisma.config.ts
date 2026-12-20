import { defineConfig, env } from "@prisma/config";

// Prisma 7 config files do not auto-load .env; load it ourselves (Node 20.6+).
try {
  process.loadEnvFile();
} catch {
  /* no .env present — env vars may come from the shell/host */
}

// Prisma 7 configuration. Connection URLs live here (not in schema.prisma).
// Used by migration/introspection commands. The app itself connects through
// a driver adapter (see lib/db.ts).
// `prisma generate` must not fail when DATABASE_URL is absent (e.g. during a
// fresh Vercel build before env vars resolve) — generation never connects.
// Migrate/deploy commands still use the real URL from the environment.
export default defineConfig({
  schema: "prisma/schema.prisma",
  datasource: {
    url: process.env.DATABASE_URL || "postgresql://placeholder:placeholder@localhost:5432/placeholder",
  },
  migrations: {
    path: "prisma/migrations",
  },
});
