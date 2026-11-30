import { z } from "zod";

export const startPaymentSchema = z.object({
  orderNumber: z
    .number({ required_error: "Order number is required.", invalid_type_error: "Order number is required." })
    .int("Order number is required.")
    .min(1, "Order number is required."),

  // Optional: pay from a different M-Pesa number than the one on the order.
  phone: z
    .string({ invalid_type_error: "Enter a valid M-Pesa phone number." })
    .transform((value) => value.replace(/\s/g, ""))
    .refine(
      (value) => /^(\+?254|0)[17]\d{8}$/.test(value),
      "Enter a valid M-Pesa phone number, e.g. 0712345678.",
    )
    .optional(),
});