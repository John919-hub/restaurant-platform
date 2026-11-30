import { z } from "zod";

const identifier = z
  .string({
    required_error: "Enter your email or phone number.",
    invalid_type_error: "Enter your email or phone number.",
  })
  .trim()
  .min(3, "Enter your email or phone number.")
  .max(254, "That is too long.");

export const registerSchema = z.object({
  name: z
    .string({ required_error: "Please enter your name.", invalid_type_error: "Please enter your name." })
    .trim()
    .min(2, "Please enter your name.")
    .max(60, "That name is too long."),
  identifier,
});

export const loginSchema = z.object({ identifier });

export const verifySchema = z.object({
  identifier,
  code: z
    .string({
      required_error: "Enter the code we sent you.",
      invalid_type_error: "Enter the code we sent you.",
    })
    .trim()
    .regex(/^\d{6,8}$/, "Enter the code we sent you."),
});