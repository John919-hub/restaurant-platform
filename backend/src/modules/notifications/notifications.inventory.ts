import { esc, wrap, type Email } from "./notifications.templates";

export interface LowStockItem {
  name: string;
  unit: string;
  quantity: number;
  reorderLevel: number;
}

function amount(quantity: number, unit: string): string {
  if (unit === "g" && Math.abs(quantity) >= 1000) return `${quantity / 1000} kg`;
  if (unit === "ml" && Math.abs(quantity) >= 1000) return `${quantity / 1000} l`;

  return `${quantity} ${unit}`;
}

export function lowStockEmail(items: LowStockItem[]): Email {
  const lines = items.map(
    (i) =>
      `${i.name}: ${amount(i.quantity, i.unit)} left (reorder level ${amount(i.reorderLevel, i.unit)})` +
      (i.quantity <= 0 ? " - OUT OF STOCK" : ""),
  );

  const subject =
    items.length === 1 ? `Low stock: ${items[0].name}` : `Low stock: ${items.length} ingredients`;

  const text = ["These ingredients are running low:", "", ...lines, "", "Please restock them soon."].join("\n");

  const html = wrap(
    `<p><strong>These ingredients are running low:</strong></p>` +
      `<ul>${lines.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` +
      `<p>Please restock them soon.</p>`,
  );

  return { subject, text, html };
}