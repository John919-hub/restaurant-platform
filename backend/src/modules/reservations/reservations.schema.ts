import { z } from "zod";

const phone = z
  .string({
    required_error: "Please enter a valid Kenyan phone number.",
    invalid_type_error: "Please enter a valid Kenyan phone number.",
  })
  .transform((value) => value.replace(/\s/g, ""))
  .refine(
    (value) => /^(\+?254|0)[17]\d{8}$/.test(value),
    "Please enter a valid Kenyan phone number, e.g. 0712345678.",
  );

export const createReservationSchema = z.object({
  name: z
    .string({ required_error: "Please enter your name.", invalid_type_error: "Please enter your name." })
    .trim()
    .min(2, "Please enter your name."),

  email: z
    .string({ invalid_type_error: "Please enter a valid email address." })
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address.")
    .optional(),

  phone,

  partySize: z
    .number({ required_error: "Enter how many guests.", invalid_type_error: "Enter how many guests." })
    .int("Enter how many guests.")
    .min(1, "Enter how many guests.")
    .max(20, "For parties above 20, please call us."),

  startsAt: z
    .string({
      required_error: "Please choose a date and time.",
      invalid_type_error: "Please choose a date and time.",
    })
    .datetime("Please choose a date and time.")
    .transform((value) => new Date(value)),
});

export type CreateReservationInput = z.infer<typeof createReservationSchema>;

export const cancelReservationSchema = z.object({ phone });