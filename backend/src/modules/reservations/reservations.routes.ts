import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";
import { cancelRateLimiter } from "../../middleware/rateLimit.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { AppError } from "../../utils/AppError";
import { asyncHandler } from "../../utils/asyncHandler";
import { cancelReservationSchema, createReservationSchema } from "./reservations.schema";
import {
  bookTable,
  cancelReservationAsCustomer,
  cancelReservationAsStaff,
  confirmReservation,
  listUpcoming,
} from "./reservations.service";

export const reservationsRouter = Router();

const staffOnly = [requireAuth, requireRole("CASHIER", "MANAGER", "ADMIN")];

function parseId(value: unknown): number {
  const id = Number(String(value));

  if (!Number.isInteger(id) || id < 1) {
    throw new AppError(400, "Invalid reservation number.");
  }

  return id;
}

reservationsRouter.post(
  "/",
  validateBody(createReservationSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await bookTable(req.body));
  }),
);

reservationsRouter.get(
  "/",
  ...staffOnly,
  asyncHandler(async (_req, res) => {
    res.json(await listUpcoming());
  }),
);

// Staff approve a pending request (PATCH). The customer is emailed.
reservationsRouter.patch(
  "/:id/confirm",
  ...staffOnly,
  asyncHandler(async (req, res) => {
    res.json(await confirmReservation(parseId(req.params.id)));
  }),
);

// Staff cancel or decline (PATCH). The customer is emailed.
reservationsRouter.patch(
  "/:id/cancel",
  ...staffOnly,
  asyncHandler(async (req, res) => {
    res.json(await cancelReservationAsStaff(parseId(req.params.id)));
  }),
);

// Customer cancel (POST). Needs the reservation number and the phone used to book.
reservationsRouter.post(
  "/:id/cancel",
  cancelRateLimiter,
  validateBody(cancelReservationSchema),
  asyncHandler(async (req, res) => {
    await cancelReservationAsCustomer(parseId(req.params.id), req.body.phone);
    res.json({ message: "Your reservation has been cancelled." });
  }),
);