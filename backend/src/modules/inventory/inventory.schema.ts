import { z } from "zod";
import { UNITS } from "./inventory.types";

const MAX = 1_000_000_000;

const whole = (message: string) =>
  z.number({ required_error: message, invalid_type_error: message }).int(message);

const name = z
  .string({
    required_error: "Enter the ingredient name.",
    invalid_type_error: "Enter the ingredient name.",
  })
  .trim()
  .min(2, "Enter the ingredient name.")
  .max(60, "The name is too long.");

const note = z.string().trim().max(200, "The note is too long.").optional();

export const createIngredientSchema = z.object({
  name,
  unit: z.enum(UNITS, { errorMap: () => ({ message: "Choose g, ml or pcs." }) }),
  quantity: whole("Enter the starting amount as a whole number.")
    .min(0, "The amount cannot be negative.")
    .max(MAX, "That amount is too large.")
    .default(0),
  reorderLevel: whole("Enter the reorder level as a whole number.")
    .min(0, "The reorder level cannot be negative.")
    .max(MAX, "That amount is too large.")
    .default(0),
});

export type CreateIngredientInput = z.infer<typeof createIngredientSchema>;

export const updateIngredientSchema = z
  .object({
    name: name.optional(),
    reorderLevel: whole("Enter the reorder level as a whole number.")
      .min(0, "The reorder level cannot be negative.")
      .max(MAX, "That amount is too large.")
      .optional(),
  })
  .refine((data) => data.name !== undefined || data.reorderLevel !== undefined, {
    message: "There is nothing to change.",
  });

export type UpdateIngredientInput = z.infer<typeof updateIngredientSchema>;

export const restockSchema = z.object({
  amount: whole("Enter the amount to add.")
    .min(1, "Enter an amount above zero.")
    .max(MAX, "That amount is too large."),
  note,
});

export const countSchema = z.object({
  quantity: whole("Enter the counted amount.")
    .min(0, "The amount cannot be negative.")
    .max(MAX, "That amount is too large."),
  note,
});

export const recipeSchema = z
  .object({
    lines: z
      .array(
        z.object({
          ingredientId: whole("Choose an ingredient.").min(1, "Choose an ingredient."),
          quantity: whole("Enter the amount per portion.")
            .min(1, "Amounts must be above zero.")
            .max(MAX, "That amount is too large."),
        }),
        { required_error: "Send the recipe lines.", invalid_type_error: "Send the recipe lines." },
      )
      .max(30, "A recipe can have at most 30 ingredients."),
  })
  .refine((data) => new Set(data.lines.map((l) => l.ingredientId)).size === data.lines.length, {
    message: "Each ingredient can appear only once in a recipe.",
  });