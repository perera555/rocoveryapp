import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
process.loadEnvFile();
const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
try {
  const email = `probe${Date.now()}@example.com`;
  const u = await prisma.user.create({ data: { email, passwordHash: "x", profile: { create: {} } } });
  const count = await prisma.user.count();
  const platforms = await prisma.platform.count();
  console.log(`OK created user ${u.id}; users=${count}; platforms=${platforms}`);
  await prisma.user.delete({ where: { id: u.id } });
  console.log("cleanup ok");
} catch (e) {
  console.log("ERROR:", e.message);
} finally {
  await prisma.$disconnect();
}
