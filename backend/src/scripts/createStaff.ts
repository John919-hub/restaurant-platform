import "dotenv/config";
import { hash } from "argon2";
import { prisma } from "../config/database";

const STAFF_ROLES = ["CASHIER", "KITCHEN", "RIDER", "MANAGER", "ADMIN"];

async function main() {
  const [name, email, password, role = "MANAGER"] = process.argv.slice(2);

  if (!name || !email || !password || !STAFF_ROLES.includes(role)) {
    console.log(
      'Usage: npx tsx src/scripts/createStaff.ts "Name" email@example.com Password123 [CASHIER|KITCHEN|RIDER|MANAGER|ADMIN]',
    );
    return;
  }

  const passwordHash = await hash(password);
  const normalizedEmail = email.trim().toLowerCase();

  const user = await prisma.user.upsert({
    where: { email: normalizedEmail },
    update: { name, password: passwordHash, role },
    create: { name, email: normalizedEmail, password: passwordHash, role },
  });

  console.log(`Staff account ready: ${user.name} (${user.role})`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });