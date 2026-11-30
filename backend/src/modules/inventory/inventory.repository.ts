import { prisma } from "../../config/database";
import type {
  Ingredient,
  OrderLineRequest,
  RecipeEntry,
  StockLevel,
  StockMovement,
  StockNeed,
  Unit,
} from "./inventory.types";

export class StockShortageError extends Error {
  ingredientName: string;

  constructor(ingredientName: string) {
    super(`Not enough ${ingredientName}`);
    this.ingredientName = ingredientName;
  }
}

export function levelOf(quantity: number, reorderLevel: number): StockLevel {
  if (quantity <= 0) return "OUT";
  if (quantity <= reorderLevel) return "LOW";
  return "OK";
}

interface IngredientRow {
  id: number;
  name: string;
  unit: string;
  quantity: number;
  reorderLevel: number;
}

function toIngredient(row: IngredientRow): Ingredient {
  return {
    id: row.id,
    name: row.name,
    unit: row.unit as Unit,
    quantity: row.quantity,
    reorderLevel: row.reorderLevel,
    level: levelOf(row.quantity, row.reorderLevel),
  };
}

// ---------- Ingredients ----------

export async function findAllIngredients(): Promise<Ingredient[]> {
  const rows = await prisma.ingredient.findMany({ orderBy: { name: "asc" } });
  return rows.map(toIngredient);
}

export async function createIngredient(
  data: { name: string; unit: string; quantity: number; reorderLevel: number },
  createdBy: string,
): Promise<Ingredient> {
  const row = await prisma.ingredient.create({
    data: {
      ...data,
      movements:
        data.quantity > 0
          ? { create: { change: data.quantity, reason: "RESTOCK", note: "Opening stock", createdBy } }
          : undefined,
    },
  });

  return toIngredient(row);
}

export async function updateIngredient(
  id: number,
  patch: { name?: string; reorderLevel?: number },
): Promise<Ingredient | null> {
  const existing = await prisma.ingredient.findUnique({ where: { id } });

  if (!existing) return null;

  const row = await prisma.ingredient.update({
    where: { id },
    data: {
      ...patch,
      // A new reorder level lets the low stock email be sent again.
      ...(patch.reorderLevel !== undefined ? { lowAlertSentAt: null } : {}),
    },
  });

  return toIngredient(row);
}

export async function deleteIngredient(id: number): Promise<"DELETED" | "NOT_FOUND" | "IN_USE"> {
  const existing = await prisma.ingredient.findUnique({ where: { id } });

  if (!existing) return "NOT_FOUND";

  const used = await prisma.recipeItem.count({ where: { ingredientId: id } });

  if (used > 0) return "IN_USE";

  await prisma.ingredient.delete({ where: { id } });

  return "DELETED";
}

export async function addStock(
  id: number,
  amount: number,
  note: string | null,
  createdBy: string,
): Promise<Ingredient | null> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.ingredient.findUnique({ where: { id } });

    if (!existing) return null;

    let row = await tx.ingredient.update({
      where: { id },
      data: { quantity: { increment: amount } },
    });

    if (row.lowAlertSentAt && row.quantity > row.reorderLevel) {
      row = await tx.ingredient.update({ where: { id }, data: { lowAlertSentAt: null } });
    }

    await tx.stockMovement.create({
      data: { ingredientId: id, change: amount, reason: "RESTOCK", note, createdBy },
    });

    return toIngredient(row);
  });
}

export async function setStock(
  id: number,
  quantity: number,
  note: string | null,
  createdBy: string,
): Promise<Ingredient | null> {
  return prisma.$transaction(async (tx) => {
    const existing = await tx.ingredient.findUnique({ where: { id } });

    if (!existing) return null;

    const row = await tx.ingredient.update({
      where: { id },
      data: {
        quantity,
        ...(quantity > existing.reorderLevel ? { lowAlertSentAt: null } : {}),
      },
    });

    if (quantity !== existing.quantity) {
      await tx.stockMovement.create({
        data: {
          ingredientId: id,
          change: quantity - existing.quantity,
          reason: "ADJUSTMENT",
          note,
          createdBy,
        },
      });
    }

    return toIngredient(row);
  });
}

// ---------- Recipes ----------

interface RecipeRow {
  menuItemId: number;
  ingredientId: number;
  quantity: number;
  ingredient: { name: string; unit: string };
}

function groupRecipes(rows: RecipeRow[]): RecipeEntry[] {
  const byMeal = new Map<number, RecipeEntry>();

  for (const row of rows) {
    const entry = byMeal.get(row.menuItemId) ?? { menuItemId: row.menuItemId, lines: [] };

    entry.lines.push({
      ingredientId: row.ingredientId,
      ingredientName: row.ingredient.name,
      unit: row.ingredient.unit as Unit,
      quantity: row.quantity,
    });

    byMeal.set(row.menuItemId, entry);
  }

  return [...byMeal.values()];
}

export async function listRecipes(): Promise<RecipeEntry[]> {
  const rows = await prisma.recipeItem.findMany({
    include: { ingredient: true },
    orderBy: [{ menuItemId: "asc" }, { id: "asc" }],
  });

  return groupRecipes(rows);
}

export async function replaceRecipe(
  menuItemId: number,
  lines: { ingredientId: number; quantity: number }[],
): Promise<RecipeEntry | "NO_MEAL" | "BAD_INGREDIENT"> {
  const meal = await prisma.menuItem.findUnique({ where: { id: menuItemId } });

  if (!meal) return "NO_MEAL";

  const ids = lines.map((l) => l.ingredientId);
  const found = await prisma.ingredient.count({ where: { id: { in: ids } } });

  if (found !== ids.length) return "BAD_INGREDIENT";

  await prisma.$transaction([
    prisma.recipeItem.deleteMany({ where: { menuItemId } }),
    prisma.recipeItem.createMany({
      data: lines.map((l) => ({ menuItemId, ingredientId: l.ingredientId, quantity: l.quantity })),
    }),
  ]);

  const rows = await prisma.recipeItem.findMany({
    where: { menuItemId },
    include: { ingredient: true },
    orderBy: { id: "asc" },
  });

  return groupRecipes(rows)[0] ?? { menuItemId, lines: [] };
}

// ---------- Using stock for orders ----------

// Works out the total of each ingredient that an order needs.
export async function findNeeds(lines: OrderLineRequest[]): Promise<StockNeed[]> {
  if (lines.length === 0) return [];

  const mealIds = [...new Set(lines.map((l) => l.menuItemId))];
  const recipe = await prisma.recipeItem.findMany({ where: { menuItemId: { in: mealIds } } });

  const portions = new Map<number, number>();

  for (const line of lines) {
    portions.set(line.menuItemId, (portions.get(line.menuItemId) ?? 0) + line.quantity);
  }

  const totals = new Map<number, number>();

  for (const row of recipe) {
    const used = row.quantity * (portions.get(row.menuItemId) ?? 0);
    totals.set(row.ingredientId, (totals.get(row.ingredientId) ?? 0) + used);
  }

  return [...totals.entries()]
    .map(([ingredientId, quantity]) => ({ ingredientId, quantity }))
    .filter((need) => need.quantity > 0)
    .sort((a, b) => a.ingredientId - b.ingredientId);
}

// Takes the stock in one transaction. Each ingredient is only reduced if enough is left,
// so two orders at the same moment cannot take the same stock. All or nothing.
export async function consumeStock(needs: StockNeed[]): Promise<void> {
  await prisma.$transaction(async (tx) => {
    for (const need of needs) {
      const result = await tx.ingredient.updateMany({
        where: { id: need.ingredientId, quantity: { gte: need.quantity } },
        data: { quantity: { decrement: need.quantity } },
      });

      if (result.count === 0) {
        const ingredient = await tx.ingredient.findUnique({ where: { id: need.ingredientId } });
        throw new StockShortageError(ingredient?.name ?? "an ingredient");
      }
    }
  });
}

export async function giveBackStock(needs: StockNeed[]): Promise<void> {
  await prisma.$transaction(
    needs.map((need) =>
      prisma.ingredient.update({
        where: { id: need.ingredientId },
        data: { quantity: { increment: need.quantity } },
      }),
    ),
  );
}

export async function logOrderUsage(orderId: number, needs: StockNeed[]): Promise<void> {
  await prisma.stockMovement.createMany({
    data: needs.map((need) => ({
      ingredientId: need.ingredientId,
      change: -need.quantity,
      reason: "ORDER",
      orderId,
    })),
  });
}

// Finds ingredients that are now low or out and have not been reported yet, and marks them reported.
export async function claimLowStockAlerts(ingredientIds: number[]) {
  const rows = await prisma.ingredient.findMany({
    where: { id: { in: ingredientIds }, lowAlertSentAt: null },
  });

  const low = rows.filter((row) => levelOf(row.quantity, row.reorderLevel) !== "OK");

  if (low.length === 0) return [];

  await prisma.ingredient.updateMany({
    where: { id: { in: low.map((row) => row.id) } },
    data: { lowAlertSentAt: new Date() },
  });

  return low.map((row) => ({
    name: row.name,
    unit: row.unit,
    quantity: row.quantity,
    reorderLevel: row.reorderLevel,
  }));
}

// Gives the stock of a cancelled order back, once.
export async function restoreOrderStock(orderId: number): Promise<number> {
  return prisma.$transaction(async (tx) => {
    const movements = await tx.stockMovement.findMany({ where: { orderId } });
    const used = movements.filter((m) => m.reason === "ORDER");

    if (used.length === 0 || movements.some((m) => m.reason === "ORDER_CANCELLED")) {
      return 0;
    }

    for (const movement of used) {
      const row = await tx.ingredient.update({
        where: { id: movement.ingredientId },
        data: { quantity: { increment: -movement.change } },
      });

      if (row.lowAlertSentAt && row.quantity > row.reorderLevel) {
        await tx.ingredient.update({ where: { id: row.id }, data: { lowAlertSentAt: null } });
      }

      await tx.stockMovement.create({
        data: {
          ingredientId: movement.ingredientId,
          change: -movement.change,
          reason: "ORDER_CANCELLED",
          orderId,
        },
      });
    }

    return used.length;
  });
}

// Meals whose recipe needs more of some ingredient than is in stock.
export async function findBlockedMenuItemIds(): Promise<Set<number>> {
  const rows = await prisma.recipeItem.findMany({ include: { ingredient: true } });
  const blocked = new Set<number>();

  for (const row of rows) {
    if (row.quantity > row.ingredient.quantity) {
      blocked.add(row.menuItemId);
    }
  }

  return blocked;
}

export async function listMovements(limit: number): Promise<StockMovement[]> {
  const rows = await prisma.stockMovement.findMany({
    include: { ingredient: true },
    orderBy: { createdAt: "desc" },
    take: limit,
  });

  return rows.map((row) => ({
    id: row.id,
    ingredientId: row.ingredientId,
    ingredientName: row.ingredient.name,
    unit: row.ingredient.unit as Unit,
    change: row.change,
    reason: row.reason,
    note: row.note,
    orderId: row.orderId,
    createdBy: row.createdBy,
    createdAt: row.createdAt.toISOString(),
  }));
}