import "dotenv/config";
import { prisma } from "../config/database";

const ingredients = [
  { name: "Beef", unit: "g", quantity: 20000, reorderLevel: 5000 },
  { name: "Chicken", unit: "g", quantity: 15000, reorderLevel: 4000 },
  { name: "Rice", unit: "g", quantity: 25000, reorderLevel: 5000 },
  { name: "Maize flour", unit: "g", quantity: 15000, reorderLevel: 3000 },
  { name: "Sukuma wiki", unit: "g", quantity: 8000, reorderLevel: 2000 },
  { name: "Onions", unit: "g", quantity: 10000, reorderLevel: 2000 },
  { name: "Passion fruit", unit: "g", quantity: 10000, reorderLevel: 2000 },
  { name: "Sugar", unit: "g", quantity: 10000, reorderLevel: 2000 },
  { name: "Cooking oil", unit: "ml", quantity: 10000, reorderLevel: 2000 },
];

// Amount used for one portion, in each ingredient's unit.
const recipes: Record<string, [string, number][]> = {
  "Beef Nyama Choma": [["Beef", 300], ["Onions", 50], ["Cooking oil", 10]],
  "Chicken Biryani": [["Chicken", 250], ["Rice", 200], ["Onions", 80], ["Cooking oil", 30]],
  "Ugali Saucer with Sukuma wiki": [["Maize flour", 150], ["Sukuma wiki", 100], ["Onions", 20], ["Cooking oil", 10]],
  "Fresh Passion Juice": [["Passion fruit", 250], ["Sugar", 30]],
};

async function main() {
  for (const item of ingredients) {
    await prisma.ingredient.upsert({ where: { name: item.name }, update: {}, create: item });
  }

  const ids = new Map((await prisma.ingredient.findMany()).map((i) => [i.name, i.id]));

  for (const [mealName, lines] of Object.entries(recipes)) {
    const meal = await prisma.menuItem.findFirst({ where: { name: mealName } });

    if (!meal) {
      console.log(`Skipped: meal not found: ${mealName}`);
      continue;
    }

    if ((await prisma.recipeItem.count({ where: { menuItemId: meal.id } })) > 0) {
      continue;
    }

    await prisma.recipeItem.createMany({
      data: lines.map(([name, quantity]) => ({
        menuItemId: meal.id,
        ingredientId: ids.get(name)!,
        quantity,
      })),
    });
  }

  console.log("Inventory sample data ready.");
}

main()
   .catch(console.error)
   .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
   });