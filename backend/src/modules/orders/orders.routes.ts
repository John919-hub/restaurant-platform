import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { AppError } from "../../utils/AppError";
import { asyncHandler } from "../../utils/asyncHandler";
import { createOrderSchema, updateStatusSchema } from "./orders.schema";
import { changeOrderStatus, listOrders, placeOrder } from "./orders.service";

export const ordersRouter = Router();

const staffOnly = [requireAuth, requireRole("CASHIER", "KITCHEN", "MANAGER", "ADMIN")];

ordersRouter.post(
  "/",
  validateBody(createOrderSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await placeOrder(req.body));
  }),
);

ordersRouter.get(
  "/",
  ...staffOnly,
  asyncHandler(async (_req, res) => {
    res.json(await listOrders());
  }),
);

ordersRouter.patch(
  "/:number/status",
  ...staffOnly,
  validateBody(updateStatusSchema),
  asyncHandler(async (req, res) => {
    const number = Number(req.params.number);

    if (!Number.isInteger(number)) {
      throw new AppError(400, "Invalid order number.");
    }

    res.json(await changeOrderStatus(number, req.body.status));
  }),
);