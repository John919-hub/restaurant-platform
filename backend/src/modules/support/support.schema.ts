import { z } from "zod";

export const lateOrderSchema = z.object({
  orderNumber: z
    .number({ required_error: "Enter your order number.", invalid_type_error: "Enter your order number." })
    .int("Enter your order number.")
    .min(1, "Enter your order number."),

  phone: z
    .string({
      required_error: "Enter the phone number you used for the order.",
      invalid_type_error: "Enter the phone number you used for the order.",
    })
    .transform((value) => value.replace(/\s/g, ""))
    .refine(
      (value) => /^(\+?254|0)[17]\d{8}$/.test(value),
      "Enter the phone number you used for the order, e.g. 0712345678.",
    ),

  message: z.string().trim().max(1000, "Please keep your message under 1000 characters.").default(""),
});

export type LateOrderInput = z.infer<typeof lateOrderSchema>;