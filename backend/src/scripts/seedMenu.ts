import "dotenv/config";
import { prisma } from "../config/database";

const items = [
  { name: "Beef Nyama Choma", price: 450, category: "Mains" },
  { name: "Chicken Biryani", price: 550, category: "Mains" },
  { name: "Ugali Saucer with Sukuma wiki", price: 150, category: "Sides" },
  { name: "Fresh Passion Juice", price: 120, category: "Drinks" },
];

async function main() {
  const restaurant =
    (await prisma.restaurant.findFirst()) ??
    (await prisma.restaurant.create({ data: { name: "Restaurant Platform" } }));

  if ((await prisma.menuItem.count()) > 0) {
    console.log("Menu already has items, skipping.");
    return;
  }

  await prisma.menuItem.createMany({
    data: items.map((item) => ({ ...item, restaurantId: restaurant.id })),
  });

  console.log(`${items.length} menu items added.`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });