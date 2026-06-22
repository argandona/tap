import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  // 1) Plan "Free" (decisión 6: solo dato, sin cobro).
  const freePlan = await prisma.plan.upsert({
    where: { name: "Free" },
    update: {},
    create: {
      name: "Free",
      price: 0,
      maxDevices: null, // sin límite en el MVP
    },
  });
  console.log(`✔ Plan listo: ${freePlan.name} (${freePlan.id})`);

  // 2) Usuario admin inicial.
  const adminEmail = process.env.ADMIN_EMAIL ?? "admin@tap.local";
  const adminPassword = process.env.ADMIN_PASSWORD ?? "changeme123";
  const passwordHash = await bcrypt.hash(adminPassword, 10);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { role: "ADMIN" },
    create: {
      email: adminEmail,
      name: "Administrador",
      passwordHash,
      role: "ADMIN",
    },
  });
  console.log(`✔ Admin listo: ${admin.email}`);
  console.log(`  (password de dev: ${adminPassword} — cámbialo en producción)`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
