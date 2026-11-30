"use client";

import { useState } from "react";
import type { MenuItem } from "../menu/types";
import { AmountInput } from "./AmountInput";
import { formatAmount } from "./format";
import type { Ingredient, RecipeEntry, RecipeLineData } from "./types";

interface RecipeEditorProps {
  meals: MenuItem[];
  ingredients: Ingredient[];
  recipes: RecipeEntry[];
  busy: boolean;
  onSave: (menuItemId: number, lines: { ingredientId: number; quantity: number }[]) => Promise<boolean>;
}

export function RecipeEditor({ meals, ingredients, recipes, busy, onSave }: RecipeEditorProps) {
  const [mealId, setMealId] = useState<number | null>(null);
  const [lines, setLines] = useState<RecipeLineData[]>([]);
  const [ingredientId, setIngredientId] = useState<number | null>(null);
  const [amount, setAmount] = useState<number | null>(null);
  const [resetKey, setResetKey] = useState(0);

  const selected = ingredients.find((i) => i.id === ingredientId);

  function chooseMeal(value: string) {
    const id = value ? Number(value) : null;
    const existing = id === null ? undefined : recipes.find((r) => r.menuItemId === id);

    setMealId(id);
    setLines(existing ? existing.lines : []);
  }

  function addLine() {
    if (!selected || amount === null || amount < 1) return;

    setLines((current) => [
      ...current.filter((l) => l.ingredientId !== selected.id),
      { ingredientId: selected.id, ingredientName: selected.name, unit: selected.unit, quantity: amount },
    ]);
    setAmount(null);
    setResetKey((k) => k + 1);
  }

  return (
    <div className="rounded-xl bg-white p-4 shadow-md">
      <h3 className="text-lg font-bold">Recipes</h3>
      <p className="mb-3 text-sm text-gray-600">
        Set what one portion of a meal uses. Stock is then taken automatically with every order.
        Meals without a recipe are not tracked.
      </p>

      <select
        value={mealId ?? ""}
        onChange={(e) => chooseMeal(e.target.value)}
        className="w-full rounded-lg border border-gray-300 px-3 py-2 sm:w-auto"
      >
        <option value="">Choose a meal...</option>
        {meals.map((meal) => (
          <option key={meal.id} value={meal.id}>
            {meal.name}
            {recipes.some((r) => r.menuItemId === Number(meal.id)) ? " (tracked)" : ""}
          </option>
        ))}
      </select>

      {mealId !== null && (
        <div className="mt-4 space-y-3">
          {lines.length === 0 && <p className="text-sm text-gray-500">No ingredients yet. This meal is not tracked.</p>}

          <ul className="space-y-1">
            {lines.map((line) => (
              <li key={line.ingredientId} className="flex items-center justify-between rounded-lg bg-gray-50 px-3 py-2">
                <span>
                  {line.ingredientName}: {formatAmount(line.quantity, line.unit)} per portion
                </span>
                <button
                  type="button"
                  onClick={() => setLines((cur) => cur.filter((l) => l.ingredientId !== line.ingredientId))}
                  className="text-sm font-semibold text-red-700 underline"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={ingredientId ?? ""}
              onChange={(e) => {
                setIngredientId(e.target.value ? Number(e.target.value) : null);
                setAmount(null);
                setResetKey((k) => k + 1);
              }}
              className="rounded-lg border border-gray-300 px-3 py-2"
            >
              <option value="">Ingredient...</option>
              {ingredients.map((i) => (
                <option key={i.id} value={i.id}>
                  {i.name} ({i.unit})
                </option>
              ))}
            </select>

            {selected && (
              <AmountInput
                key={`${selected.id}-${resetKey}`}
                unit={selected.unit}
                onValue={setAmount}
                placeholder="Per portion"
              />
            )}

            <button
              type="button"
              disabled={!selected || amount === null || amount < 1}
              onClick={addLine}
              className="rounded-lg border border-gray-400 px-3 py-2 text-sm font-semibold hover:bg-gray-100 disabled:opacity-50"
            >
              Add to recipe
            </button>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() =>
              onSave(mealId, lines.map(({ ingredientId: id, quantity }) => ({ ingredientId: id, quantity })))
            }
            className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800 disabled:opacity-50"
          >
            Save recipe
          </button>
        </div>
      )}
    </div>
  );
}