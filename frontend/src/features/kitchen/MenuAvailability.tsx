"use client";

import { formatKSh } from "@/lib/format";
import { useMenuAvailability } from "./useMenuAvailability";

export function MenuAvailability() {
  const { items, loading, error, busyId, setAvailable } = useMenuAvailability();

  return (
    <section className="mx-auto max-w-6xl px-6 pb-10">
      <h2 className="mb-1 text-2xl font-bold">Menu availability</h2>
      <p className="mb-4 text-sm text-gray-500">
        Mark a meal sold out when the kitchen runs out. Meals whose ingredients run out are switched
        off automatically.
      </p>

      {loading && <p>Loading menu...</p>}
      {error && <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">{error}</p>}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-md"
          >
            <div>
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm text-gray-500">
                {item.category} · {formatKSh(item.price)}
              </p>
              <p
                className={`mt-1 text-sm font-semibold ${
                  item.available ? "text-green-600" : "text-red-600"
                }`}
              >
                {item.outOfStock ? "Out of ingredients" : item.available ? "Available" : "Sold out"}
              </p>
            </div>

            <button
              type="button"
              disabled={busyId === item.id || item.outOfStock}
              onClick={() => setAvailable(item.id, !item.available)}
              className={
                item.outOfStock
                  ? "rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold text-gray-500 disabled:opacity-60"
                  : item.available
                    ? "rounded-lg border border-red-600 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    : "rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
              }
            >
              {item.outOfStock ? "Restock to sell" : item.available ? "Mark sold out" : "Mark available"}
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}