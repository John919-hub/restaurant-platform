import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { updateAvailabilitySchema } from "./menus.schema";
import { changeAvailability, listMenu } from "./menus.service";

export const menusRouter = Router();

menusRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    res.json(await listMenu());
  }),
);

// Staff only: mark a meal sold out or available again.
menusRouter.patch(
  "/:id/availability",
  requireAuth,
  requireRole("CASHIER", "KITCHEN", "MANAGER", "ADMIN"),
  validateBody(updateAvailabilitySchema),
  asyncHandler(async (req, res) => {
    res.json(await changeAvailability(String(req.params.id), req.body.available));
  }), 
);