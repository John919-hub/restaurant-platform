import type { Unit } from "./types";

const trim = (n: number) => String(Math.round(n * 1000) / 1000);

export function formatAmount(quantity: number, unit: Unit): string {
  if (unit === "g" && Math.abs(quantity) >= 1000) return `${trim(quantity / 1000)} kg`;
  if (unit === "ml" && Math.abs(quantity) >= 1000) return `${trim(quantity / 1000)} l`;

  return `${quantity} ${unit}`;
}

// What staff can type: the base unit, or the bigger unit (kg or l).
export function unitOptions(unit: Unit): { label: string; factor: number }[] {
  if (unit === "g") return [{ label: "g", factor: 1 }, { label: "kg", factor: 1000 }];
  if (unit === "ml") return [{ label: "ml", factor: 1 }, { label: "l", factor: 1000 }];

  return [{ label: "pcs", factor: 1 }];
}