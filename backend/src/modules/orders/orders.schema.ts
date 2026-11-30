import { z } from "zod";
import { ORDER_STATUSES, ORDER_TYPES } from "./orders.types";

const text = (message: string) => ({
  required_error: message,
  invalid_type_error: message,
});

export const createOrderSchema = z
  .object({
    // Optional for dine-in orders, where the table name is used instead.
    customerName: z
      .string({ invalid_type_error: "Please enter your name." })
      .trim()
      .max(60, "That name is too long.")
      .optional(),

    customerEmail: z
      .string(text("Please enter a valid email address."))
      .trim()
      .toLowerCase()
      .email("Please enter a valid email address.")
      .optional(),

    phone: z
      .string(text("Please enter a valid Kenyan phone number, e.g. 0712345678."))
      .transform((value) => value.replace(/\s/g, ""))
      .refine(
        (value) => /^(\+?254|0)[17]\d{8}$/.test(value),
        "Please enter a valid Kenyan phone number, e.g. 0712345678.",
      ),

    type: z
      .enum(ORDER_TYPES, { errorMap: () => ({ message: "Choose pickup, delivery or dine-in." }) })
      .default("PICKUP"),

    deliveryAddress: z.string().trim().max(200, "The address is too long.").optional(),

    // The secret part of a table's QR code.
    tableToken: z.string().trim().max(60, "This table code is not valid.").optional(),

    items: z
      .array(
        z.object({
          menuItemId: z.string(text("Invalid meal.")),
          quantity: z
            .number(text("Invalid quantity."))
            .int("Invalid quantity.")
            .min(1, "Invalid quantity.")
            .max(20, "Invalid quantity."),
        }),
        text("Your cart is empty."),
      )
      .min(1, "Your cart is empty."),
  })
  .superRefine((data, ctx) => {
    if (data.type !== "DINE_IN" && (data.customerName?.length ?? 0) < 2) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["customerName"],
        message: "Please enter your name.",
      });
    }

    if (data.type === "DELIVERY" && (data.deliveryAddress?.length ?? 0) < 5) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["deliveryAddress"],
        message: "Please enter your delivery address.",
      });
    }

    if (data.type === "DINE_IN" && !data.tableToken) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["tableToken"],
        message: "Scan the QR code on your table to order.",
      });
    }
  });

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

export const updateStatusSchema = z.object({
  status: z.enum(ORDER_STATUSES, { errorMap: () => ({ message: "Invalid status." }) }),
});