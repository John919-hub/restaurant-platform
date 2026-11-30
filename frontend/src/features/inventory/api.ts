import type { MenuItem } from "../menu/types";
import type { Ingredient, RecipeEntry, StockMovement, Unit } from "./types";

export class AuthError extends Error {}

async function request<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`/api/inventory/${path}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new Error("Unable to reach the restaurant. Please try again.");
  }

  const data = await response.json().catch(() => null);

  if (response.status === 401) throw new AuthError("Please log in.");

  if (!response.ok) {
    throw new Error(data?.error ?? `Request failed (error ${response.status}).`);
  }

  return data as T;
}

export const listIngredients = () => request<Ingredient[]>("ingredients");
export const listRecipes = () => request<RecipeEntry[]>("recipes");
export const listMovements = () => request<StockMovement[]>("movements");

export const createIngredient = (input: {
  name: string;
  unit: Unit;
  quantity: number;
  reorderLevel: number;
}) => request<Ingredient>("ingredients", "POST", input);

export const updateIngredient = (id: number, patch: { name?: string; reorderLevel?: number }) =>
  request<Ingredient>(`ingredients/${id}`, "PATCH", patch);

export const removeIngredient = (id: number) =>
  request<{ message: string }>(`ingredients/${id}`, "DELETE");

export const restock = (id: number, amount: number) =>
  request<Ingredient>(`ingredients/${id}/restock`, "POST", { amount });

export const countStock = (id: number, quantity: number) =>
  request<Ingredient>(`ingredients/${id}/count`, "POST", { quantity });

export const saveRecipe = (menuItemId: number, lines: { ingredientId: number; quantity: number }[]) =>
  request<RecipeEntry>(`recipes/${menuItemId}`, "PUT", { lines });

export async function getMeals(): Promise<MenuItem[]> {
  const response = await fetch("/api/menu", { cache: "no-store" });

  if (!response.ok) throw new Error("Could not load the menu.");

  return response.json();
}

export async function getMe(): Promise<{ name: string; role: string }> {
  const response = await fetch("/api/auth/me", { cache: "no-store" });

  if (response.status === 401) throw new AuthError("Please log in.");
  if (!response.ok) throw new Error("Could not load your account.");

  return response.json();
}