"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { MenuItem } from "../menu/types";
import * as api from "./api";
import type { Ingredient, RecipeEntry, StockMovement, Unit } from "./types";

export function useInventory() {
  const router = useRouter();
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);
  const [recipes, setRecipes] = useState<RecipeEntry[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [meals, setMeals] = useState<MenuItem[]>([]);
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handle = useCallback(
    (err: unknown) => {
      if (err instanceof api.AuthError) {
        router.push("/login");
        return;
      }

      setError(err instanceof Error ? err.message : "Something went wrong.");
    },
    [router],
  );

  const load = useCallback(async () => {
    try {
      const [list, recipeList, moves, menu, me] = await Promise.all([
        api.listIngredients(),
        api.listRecipes(),
        api.listMovements(),
        api.getMeals(),
        api.getMe(),
      ]);

      setIngredients(list);
      setRecipes(recipeList);
      setMovements(moves);
      setMeals(menu);
      setRole(me.role);
      setError("");
    } catch (err) {
      handle(err);
    } finally {
      setLoading(false);
    }
  }, [handle]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 30_000);

    return () => clearInterval(timer);
  }, [load]);

  // Runs an action, then reloads. Returns true on success so forms can clear themselves.
  async function run(action: () => Promise<unknown>): Promise<boolean> {
    setBusy(true);
    setError("");

    try {
      await action();
      await load();
      return true;
    } catch (err) {
      handle(err);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return {
    ingredients,
    recipes,
    movements,
    meals,
    loading,
    busy,
    error,
    isManager: role === "MANAGER" || role === "ADMIN",
    canStock: ["KITCHEN", "MANAGER", "ADMIN"].includes(role),
    create: (input: { name: string; unit: Unit; quantity: number; reorderLevel: number }) =>
      run(() => api.createIngredient(input)),
    update: (id: number, patch: { name?: string; reorderLevel?: number }) =>
      run(() => api.updateIngredient(id, patch)),
    remove: (id: number) => run(() => api.removeIngredient(id)),
    restock: (id: number, amount: number) => run(() => api.restock(id, amount)),
    count: (id: number, quantity: number) => run(() => api.countStock(id, quantity)),
    saveRecipe: (menuItemId: number, lines: { ingredientId: number; quantity: number }[]) =>
      run(() => api.saveRecipe(menuItemId, lines)),
  };
}