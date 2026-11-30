"use client";

import { useState } from "react";
import { AmountInput } from "./AmountInput";
import { formatAmount } from "./format";
import type { Ingredient, StockLevel } from "./types";

const badge: Record<StockLevel, string> = {
  OK: "bg-green-100 text-green-700",
  LOW: "bg-orange-100 text-orange-700",
  OUT: "bg-red-100 text-red-700",
};

const label: Record<StockLevel, string> = {
  OK: "In stock",
  LOW: "Running low",
  OUT: "Out of stock",
};

interface IngredientRowProps {
  item: Ingredient;
  canStock: boolean;
  isManager: boolean;
  busy: boolean;
  onRestock: (id: number, amount: number) => Promise<boolean>;
  onCount: (id: number, quantity: number) => Promise<boolean>;
  onUpdate: (id: number, patch: { name?: string; reorderLevel?: number }) => Promise<boolean>;
  onRemove: (id: number) => Promise<boolean>;
}

export function IngredientRow({
  item,
  canStock,
  isManager,
  busy,
  onRestock,
  onCount,
  onUpdate,
  onRemove,
}: IngredientRowProps) {
  const [amount, setAmount] = useState<number | null>(null);
  const [resetKey, setResetKey] = useState(0);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(item.name);
  const [level, setLevel] = useState<number | null>(item.reorderLevel);

  async function submit(action: (id: number, value: number) => Promise<boolean>) {
    if (amount === null) return;

    if (await action(item.id, amount)) {
      setAmount(null);
      setResetKey((k) => k + 1);
    }
  }

  async function saveEdit() {
    if (level === null) return;

    if (await onUpdate(item.id, { name, reorderLevel: level })) {
      setEditing(false);
    }
  }

  function remove() {
    if (window.confirm(`Delete ${item.name}? Its stock history is deleted too.`)) {
      onRemove(item.id);
    }
  }

  return (
    <div className="rounded-xl bg-white p-4 shadow-md">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-lg font-semibold">{item.name}</p>
          <p className="text-sm text-gray-600">
            In stock: <strong>{formatAmount(item.quantity, item.unit)}</strong> · Reorder at:{" "}
            {formatAmount(item.reorderLevel, item.unit)}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${badge[item.level]}`}>
          {label[item.level]}
        </span>
      </div>

      {canStock && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <AmountInput key={`${item.id}-${resetKey}`} unit={item.unit} onValue={setAmount} disabled={busy} />
          <button
            type="button"
            disabled={busy || amount === null}
            onClick={() => submit(onRestock)}
            className="rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
          >
            Add stock
          </button>
          <button
            type="button"
            disabled={busy || amount === null}
            onClick={() => submit(onCount)}
            className="rounded-lg border border-gray-400 px-3 py-2 text-sm font-semibold hover:bg-gray-100 disabled:opacity-50"
          >
            Set count
          </button>
        </div>
      )}

      {isManager && !editing && (
        <div className="mt-3 flex gap-3 text-sm">
          <button type="button" onClick={() => setEditing(true)} className="font-semibold text-gray-700 underline">
            Edit
          </button>
          <button type="button" disabled={busy} onClick={remove} className="font-semibold text-red-700 underline">
            Delete
          </button>
        </div>
      )}

      {isManager && editing && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-lg border border-gray-300 px-3 py-2"
          />
          <AmountInput unit={item.unit} initial={item.reorderLevel} onValue={setLevel} placeholder="Reorder level" />
          <button
            type="button"
            disabled={busy || level === null}
            onClick={saveEdit}
            className="rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white hover:bg-red-800 disabled:opacity-50"
          >
            Save
          </button>
          <button type="button" onClick={() => setEditing(false)} className="text-sm underline">
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}