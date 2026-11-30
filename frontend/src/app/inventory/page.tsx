"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AddIngredientForm } from "@/features/inventory/AddIngredientForm";
import { IngredientRow } from "@/features/inventory/IngredientRow";
import { MovementList } from "@/features/inventory/MovementList";
import { RecipeEditor } from "@/features/inventory/RecipeEditor";
import type { StockLevel } from "@/features/inventory/types";
import { useInventory } from "@/features/inventory/useInventory";

const rank: Record<StockLevel, number> = { OUT: 0, LOW: 1, OK: 2 };

export default function InventoryPage() {
  const router = useRouter();
  const inv = useInventory();

  const sorted = [...inv.ingredients].sort(
    (a, b) => rank[a.level] - rank[b.level] || a.name.localeCompare(b.name),
  );
  const flagged = inv.ingredients.filter((i) => i.level !== "OK").length;

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900">
      <header className="flex items-center justify-between bg-red-700 px-6 py-5 text-white">
        <h1 className="text-2xl font-bold">Inventory</h1>
        <div className="flex gap-3">
          <Link href="/kitchen" className="rounded-lg border border-white/50 px-3 py-1 text-sm hover:bg-red-800">
            Kitchen
          </Link>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-white/50 px-3 py-1 text-sm hover:bg-red-800"
          >
            Log out
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-4xl space-y-8 px-6 py-8">
        {inv.loading && <p>Loading inventory...</p>}
        {inv.error && <p className="rounded-lg bg-red-100 p-3 text-red-700">{inv.error}</p>}

        {flagged > 0 && (
          <p className="rounded-xl border border-orange-300 bg-orange-50 p-4 font-semibold text-orange-900">
            {flagged} {flagged === 1 ? "ingredient needs" : "ingredients need"} restocking.
          </p>
        )}

        <section>
          <h2 className="mb-3 text-2xl font-bold">Ingredients</h2>

          {!inv.loading && sorted.length === 0 && (
            <p className="text-gray-500">No ingredients yet. Add the first one below.</p>
          )}

          <div className="space-y-3">
            {sorted.map((item) => (
              <IngredientRow
                key={item.id}
                item={item}
                canStock={inv.canStock}
                isManager={inv.isManager}
                busy={inv.busy}
                onRestock={inv.restock}
                onCount={inv.count}
                onUpdate={inv.update}
                onRemove={inv.remove}
              />
            ))}
          </div>
        </section>

        {inv.isManager && (
          <>
            <AddIngredientForm busy={inv.busy} onCreate={inv.create} />
            <RecipeEditor
              meals={inv.meals}
              ingredients={inv.ingredients}
              recipes={inv.recipes}
              busy={inv.busy}
              onSave={inv.saveRecipe}
            />
          </>
        )}

        <section>
          <h2 className="mb-3 text-2xl font-bold">Recent stock activity</h2>
          <MovementList items={inv.movements} />
        </section>
      </div>
    </main>
  );
}