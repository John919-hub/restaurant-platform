"use client";

import { useState } from "react";
import { AmountInput } from "./AmountInput";
import type { Unit } from "./types";

interface AddIngredientFormProps {
  busy: boolean;
  onCreate: (input: { name: string; unit: Unit; quantity: number; reorderLevel: number }) => Promise<boolean>;
}

export function AddIngredientForm({ busy, onCreate }: AddIngredientFormProps) {
  const [name, setName] = useState("");
  const [unit, setUnit] = useState<Unit>("g");
  const [quantity, setQuantity] = useState<number | null>(null);
  const [reorder, setReorder] = useState<number | null>(null);
  const [resetKey, setResetKey] = useState(0);

  async function submit() {
    const ok = await onCreate({ name, unit, quantity: quantity ?? 0, reorderLevel: reorder ?? 0 });

    if (ok) {
      setName("");
      setQuantity(null);
      setReorder(null);
      setResetKey((k) => k + 1);
    }
  }

  return (
    <div className="rounded-xl bg-white p-4 shadow-md">
      <h3 className="mb-3 text-lg font-bold">Add an ingredient</h3>

      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label className="block text-sm font-semibold">Name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Tomatoes"
            className="rounded-lg border border-gray-300 px-3 py-2"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold">Counted in</label>
          <select
            value={unit}
            onChange={(e) => setUnit(e.target.value as Unit)}
            className="rounded-lg border border-gray-300 px-3 py-2"
          >
            <option value="g">Grams (g)</option>
            <option value="ml">Millilitres (ml)</option>
            <option value="pcs">Pieces (pcs)</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold">Starting stock</label>
          <AmountInput key={`q-${unit}-${resetKey}`} unit={unit} onValue={setQuantity} />
        </div>

        <div>
          <label className="block text-sm font-semibold">Reorder level</label>
          <AmountInput key={`r-${unit}-${resetKey}`} unit={unit} onValue={setReorder} />
        </div>

        <button
          type="button"
          disabled={busy || name.trim().length < 2}
          onClick={submit}
          className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800 disabled:opacity-50"
        >
          Add
        </button>
      </div>
    </div>
  );
}