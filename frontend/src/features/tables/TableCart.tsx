"use client";

import { formatKSh } from "@/lib/format";
import type { CartLine } from "../cart/types";
import type { useTableOrdering } from "./useTableOrdering";

interface TableCartProps {
  lines: CartLine[];
  total: number;
  onIncrease: (id: string) => void;
  onDecrease: (id: string) => void;
  onRemove: (id: string) => void;
  ordering: ReturnType<typeof useTableOrdering>;
}

export function TableCart({ lines, total, onIncrease, onDecrease, onRemove, ordering }: TableCartProps) {
  return (
    <aside className="h-fit rounded-xl bg-white p-6 shadow-md lg:sticky lg:top-6">
      <h2 className="mb-4 text-2xl font-bold">Your order</h2>

      {lines.length === 0 ? (
        <p className="py-6 text-center text-gray-500">
          Your cart is empty. Add a meal from the menu to get started.
        </p>
      ) : (
        <>
          <ul className="divide-y divide-gray-200">
            {lines.map(({ item, quantity }) => (
              <li key={item.id} className="py-4">
                <div className="flex justify-between gap-3">
                  <p className="font-semibold">{item.name}</p>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onDecrease(item.id)}
                      className="h-8 w-8 rounded-full border border-gray-300 font-bold hover:bg-gray-100"
                    >
                      −
                    </button>
                    <span className="w-6 text-center font-semibold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => onIncrease(item.id)}
                      className="h-8 w-8 rounded-full border border-gray-300 font-bold hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>

                  <p className="font-bold">{formatKSh(item.price * quantity)}</p>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-between border-t border-gray-200 pt-4">
            <span className="text-lg font-semibold">Total</span>
            <span className="text-2xl font-bold text-red-700">{formatKSh(total)}</span>
          </div>

          <div className="mt-5 space-y-3">
            <input
              value={ordering.name}
              onChange={(e) => ordering.setName(e.target.value)}
              placeholder="Your name (optional)"
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
            <input
              type="tel"
              value={ordering.phone}
              onChange={(e) => ordering.setPhone(e.target.value)}
              placeholder="Phone, e.g. 0712345678"
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>

          {ordering.error && (
            <p className="mt-3 rounded-lg bg-red-100 p-3 text-sm text-red-700">{ordering.error}</p>
          )}

          <button
            type="button"
            onClick={ordering.placeOrder}
            disabled={ordering.placing}
            className="mt-5 w-full rounded-lg bg-red-700 px-4 py-3 text-lg font-semibold text-white hover:bg-red-800 disabled:bg-gray-300"
          >
            {ordering.placing ? "Sending..." : "Send order to the kitchen"}
          </button>
        </>
      )}
    </aside>
  );
}