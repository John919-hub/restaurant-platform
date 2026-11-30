import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string({ required_error: "Enter your email.", invalid_type_error: "Enter your email." })
    .trim()
    .toLowerCase()
    .email("Enter a valid email address."),
  password: z
    .string({ required_error: "Enter your password.", invalid_type_error: "Enter your password." })
    .min(1, "Enter your password."),
});

export type LoginInput = z.infer<typeof loginSchema>;