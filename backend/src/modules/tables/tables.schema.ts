import { z } from "zod";

export const createTableSchema = z.object({
  label: z
    .string({ required_error: "Enter the table name.", invalid_type_error: "Enter the table name." })
    .trim()
    .min(1, "Enter the table name.")
    .max(20, "The table name is too long."),
  seats: z
    .number({ required_error: "Enter the number of seats.", invalid_type_error: "Enter the number of seats." })
    .int("Enter the number of seats.")
    .min(1, "A table needs at least 1 seat.")
    .max(50, "That is too many seats."),
});

export type CreateTableInput = z.infer<typeof createTableSchema>;
