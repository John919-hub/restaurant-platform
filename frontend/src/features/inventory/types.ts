export type Unit = "g" | "ml" | "pcs";
export type StockLevel = "OK" | "LOW" | "OUT";

export interface Ingredient {
  id: number;
  name: string;
  unit: Unit;
  quantity: number;
  reorderLevel: number;
  level: StockLevel;
}

export interface RecipeLineData {
  ingredientId: number;
  ingredientName: string;
  unit: Unit;
  quantity: number;
}

export interface RecipeEntry {
  menuItemId: number;
  lines: RecipeLineData[];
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