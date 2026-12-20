// Seeds the Platform directory from the canonical links list.
// Run: npm run db:seed  (requires a real DATABASE_URL).
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { PLATFORMS } from "../lib/recovery/links";

try {
  process.loadEnvFile();
} catch {
  /* env may come from the shell */
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }),
});

async function main() {
  for (const p of PLATFORMS) {
    await prisma.platform.upsert({
      where: { slug: p.slug },
      update: {
        name: p.name,
        category: p.category,
        hackedUrl: p.hacked ?? null,
        recoverUrl: p.recover ?? null,
        identifyUrl: p.identify ?? null,
        active: true,
      },
      create: {
        slug: p.slug,
        name: p.name,
        category: p.category,
        hackedUrl: p.hacked ?? null,
        recoverUrl: p.recover ?? null,
        identifyUrl: p.identify ?? null,
      },
    });
  }
  const count = await prisma.platform.count();
  console.log(`Seeded platforms. Total in directory: ${count}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
