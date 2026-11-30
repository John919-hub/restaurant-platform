import "dotenv/config";
import { prisma } from "../config/database";

const tables = [
  { label: "T1", seats: 2 },
  { label: "T2", seats: 2 },
  { label: "T3", seats: 4 },
  { label: "T4", seats: 4 },
  { label: "T5", seats: 6 },
  { label: "T6", seats: 8 },
];

async function main() {
  for (const table of tables) {
    await prisma.diningTable.upsert({
      where: { label: table.label },
      update: { seats: table.seats },
      create: table,
    });
  }

  console.log(`${tables.length} tables ready.`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });