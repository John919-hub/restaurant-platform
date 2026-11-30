import { Router } from "express";
import { supportRateLimiter } from "../../middleware/rateLimit.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { lateOrderSchema } from "./support.schema";
import { getSupportContact, reportLateOrder } from "./support.service";

export const supportRouter = Router();

// Public contact details, shown on the support page.
supportRouter.get("/", (_req, res) => {
  res.json(getSupportContact());
});

supportRouter.post(
  "/late",
  supportRateLimiter,
  validateBody(lateOrderSchema),
  asyncHandler(async (req, res) => {
    res.status(202).json(await reportLateOrder(req.body));
  }),
);