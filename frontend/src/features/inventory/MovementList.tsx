import { formatAmount } from "./format";
import type { StockMovement } from "./types";

const reasonLabel: Record<string, string> = {
  RESTOCK: "Stock added",
  ADJUSTMENT: "Count set",
  ORDER: "Used by order",
  ORDER_CANCELLED: "Order cancelled",
};

export function MovementList({ items }: { items: StockMovement[] }) {
  if (items.length === 0) {
    return <p className="text-gray-500">No stock activity yet.</p>;
  }

  return (
    <ul className="divide-y divide-gray-200 rounded-xl bg-white shadow-md">
      {items.map((m) => (
        <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
          <span>
            <strong>{m.ingredientName}</strong>{" "}
            <span className={m.change >= 0 ? "text-green-700" : "text-red-700"}>
              {m.change >= 0 ? "+" : "-"}
              {formatAmount(Math.abs(m.change), m.unit)}
            </span>{" "}
            · {reasonLabel[m.reason] ?? m.reason}
            {m.orderId ? ` #${m.orderId}` : ""}
            {m.note ? ` · ${m.note}` : ""}
            {m.createdBy ? ` · ${m.createdBy}` : ""}
          </span>
          <span className="text-gray-500">
            {new Date(m.createdAt).toLocaleString("en-KE", {
              timeZone: "Africa/Nairobi",
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </span>
        </li>
      ))}
    </ul>
  );
}