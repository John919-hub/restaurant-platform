export const UNITS = ["g", "ml", "pcs"] as const;

export type Unit = (typeof UNITS)[number];
export type StockLevel = "OK" | "LOW" | "OUT";

export interface Ingredient {
  id: number;
  name: string;
  unit: Unit;
  quantity: number;
  reorderLevel: number;
  level: StockLevel;
}

export interface RecipeLine {
  ingredientId: number;
  ingredientName: string;
  unit: Unit;
  quantity: number;
}

export interface RecipeEntry {
  menuItemId: number;
  lines: RecipeLine[];
}

export interface StockMovement {
  id: number;
  ingredientId: number;
  ingredientName: string;
  unit: Unit;
  change: number;
  reason: string;
  note: string | null;
  orderId: number | null;
  createdBy: string | null;
  createdAt: string;
}

export interface StockNeed {
  ingredientId: number;
  quantity: number;
}

export interface OrderLineRequest {
  menuItemId: number;
  quantity: number;
}