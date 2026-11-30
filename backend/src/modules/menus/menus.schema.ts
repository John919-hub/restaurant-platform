import { z } from "zod";

export const updateAvailabilitySchema = z.object({
    available: z.boolean({
        required_error: "Say whether the meal is available.",
        invalid_type_error: "Say whether the meal is available.",
    }),
});

