import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { AppError } from "../../utils/AppError";
import { asyncHandler } from "../../utils/asyncHandler";
import type { AuthUser } from "../auth/auth.types";
import {
  countSchema,
  createIngredientSchema,
  recipeSchema,
  restockSchema,
  updateIngredientSchema,
} from "./inventory.schema";
import {
  countStock,
  createIngredient,
  listIngredients,
  listMovements,
  listRecipes,
  removeIngredient,
  restock,
  saveRecipe,
  updateIngredient,
} from "./inventory.service";

export const inventoryRouter = Router();

const viewers = [requireAuth, requireRole("CASHIER", "KITCHEN", "MANAGER", "ADMIN")];
const stockers = [requireAuth, requireRole("KITCHEN", "MANAGER", "ADMIN")];
const managers = [requireAuth, requireRole("MANAGER", "ADMIN")];

function parseId(value: unknown): number {
  const id = Number(String(value));

  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(400, "Invalid id.");
  }

  return id;
}


const userName = (locals: Record<string, unknown>) => (locals.user as AuthUser | undefined)?.name ?? "unknown";

inventoryRouter.get("/ingredients", ...viewers, asyncHandler(async (_req, res) => {
  res.json(await listIngredients());
}));

inventoryRouter.post("/ingredients", ...managers, validateBody(createIngredientSchema), asyncHandler(async (req, res) => {
  res.status(201).json(await createIngredient(req.body, userName(res.locals)));
}));

inventoryRouter.patch("/ingredients/:id", ...managers, validateBody(updateIngredientSchema), asyncHandler(async (req, res) => {
  res.json(await updateIngredient(parseId(req.params.id), req.body));
}));

inventoryRouter.delete("/ingredients/:id", ...managers, asyncHandler(async (req, res) => {
  res.json(await removeIngredient(parseId(req.params.id)));
}));

// Add delivered stock.
inventoryRouter.post("/ingredients/:id/restock", ...stockers, validateBody(restockSchema), asyncHandler(async (req, res) => {
  res.json(await restock(parseId(req.params.id), req.body.amount, req.body.note, userName(res.locals)));
}));

// Set the stock to a counted amount (stocktake, spoilage, corrections).
inventoryRouter.post("/ingredients/:id/count", ...stockers, validateBody(countSchema), asyncHandler(async (req, res) => {
  res.json(await countStock(parseId(req.params.id), req.body.quantity, req.body.note, userName(res.locals)));
}));

inventoryRouter.get("/recipes", ...viewers, asyncHandler(async (_req, res) => {
  res.json(await listRecipes());
}));

// Replaces the whole recipe of one meal. An empty list stops tracking that meal.
inventoryRouter.put("/recipes/:menuItemId", ...managers, validateBody(recipeSchema), asyncHandler(async (req, res) => {
  res.json(await saveRecipe(parseId(req.params.menuItemId), req.body.lines));
}));

inventoryRouter.get("/movements", ...viewers, asyncHandler(async (_req, res) => {
  res.json(await listMovements());
}));