import { AppError } from "../../utils/AppError";
import { notifyLowStock } from "../notifications/notifications.service";
import type { CreateIngredientInput, UpdateIngredientInput } from "./inventory.schema";
import * as repo from "./inventory.repository";
import type { OrderLineRequest, StockNeed } from "./inventory.types";

const isUniqueError = (err: unknown) =>
  typeof err === "object" && err !== null && (err as { code?: string }).code === "P2002";

const DUPLICATE = "An ingredient with that name already exists.";

export const listIngredients = () => repo.findAllIngredients();
export const listRecipes = () => repo.listRecipes();
export const listMovements = () => repo.listMovements(40);
export const getBlockedMenuItemIds = () => repo.findBlockedMenuItemIds();

export async function createIngredient(input: CreateIngredientInput, by: string) {
  try {
    return await repo.createIngredient(input, by);
  } catch (err) {
    if (isUniqueError(err)) throw new AppError(409, DUPLICATE);
    throw err;
  }
}

export async function updateIngredient(id: number, patch: UpdateIngredientInput) {
  try {
    const row = await repo.updateIngredient(id, patch);

    if (!row) throw new AppError(404, "Ingredient not found.");

    return row;
  } catch (err) {
    if (isUniqueError(err)) throw new AppError(409, DUPLICATE);
    throw err;
  }
}

export async function removeIngredient(id: number) {
  const result = await repo.deleteIngredient(id);

  if (result === "NOT_FOUND") throw new AppError(404, "Ingredient not found.");
  if (result === "IN_USE") {
    throw new AppError(409, "This ingredient is used in a recipe. Remove it from the recipes first.");
  }

  return { message: "Ingredient deleted." };
}

export async function restock(id: number, amount: number, note: string | undefined, by: string) {
  const row = await repo.addStock(id, amount, note ?? null, by);

  if (!row) throw new AppError(404, "Ingredient not found.");

  return row;
}

export async function countStock(id: number, quantity: number, note: string | undefined, by: string) {
  const row = await repo.setStock(id, quantity, note ?? null, by);

  if (!row) throw new AppError(404, "Ingredient not found.");

  return row;
}

export async function saveRecipe(
  menuItemId: number,
  lines: { ingredientId: number; quantity: number }[],
) {
  const result = await repo.replaceRecipe(menuItemId, lines);

  if (result === "NO_MEAL") throw new AppError(404, "Meal not found.");
  if (result === "BAD_INGREDIENT") throw new AppError(400, "One of the ingredients does not exist.");

  return result;
}

// ---------- Used by the orders module ----------

// Takes the ingredients an order needs. Refuses the order if any ingredient is short.
export async function reserveStock(lines: OrderLineRequest[]): Promise<StockNeed[]> {
  const needs = await repo.findNeeds(lines);

  if (needs.length === 0) return [];

  try {
    await repo.consumeStock(needs);
  } catch (err) {
    if (err instanceof repo.StockShortageError) {
      throw new AppError(
        409,
        `Sorry, we cannot make that order right now: not enough ${err.ingredientName}. Please remove the meals that use it.`,
      );
    }

    throw err;
  }

  return needs;
}

export const giveBackStock = (needs: StockNeed[]) => repo.giveBackStock(needs);

// Writes the stock log for an order and sends a low stock email if needed.
export async function recordOrderUsage(orderNumber: number, needs: StockNeed[]) {
  if (needs.length === 0) return;

  await repo.logOrderUsage(orderNumber, needs);

  const low = await repo.claimLowStockAlerts(needs.map((need) => need.ingredientId));

  if (low.length > 0) {
    notifyLowStock(low);
  }
}

export const restoreStockForOrder = (orderNumber: number) => repo.restoreOrderStock(orderNumber);