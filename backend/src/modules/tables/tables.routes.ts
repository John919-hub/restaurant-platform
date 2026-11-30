import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/auth.middleware";
import { tableTokenRateLimiter } from "../../middleware/rateLimit.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { AppError } from "../../utils/AppError";
import { asyncHandler } from "../../utils/asyncHandler";
import { createTableSchema } from "./tables.schema";
import {
  addTable,
  getPublicOrderStatus,
  getPublicTable,
  listTables,
  newQrCode,
} from "./tables.service";

export const tablesRouter = Router();

const managers = [requireAuth, requireRole("MANAGER", "ADMIN")];

function parseNumber(value: unknown, message: string): number {
  const number = Number(String(value));

  if (!Number.isInteger(number) || number < 1) {
    throw new AppError(400, message);
  }

  return number;
}

// What a customer sees after scanning: just the table name.
tablesRouter.get(
  "/public/:token",
  tableTokenRateLimiter,
  asyncHandler(async (req, res) => {
    res.json(await getPublicTable(String(req.params.token)));
  }),
);

// The progress of an order placed from this table.
tablesRouter.get(
  "/public/:token/orders/:number",
  tableTokenRateLimiter,
  asyncHandler(async (req, res) => {
    const number = parseNumber(req.params.number, "Invalid order number.");

    res.json(await getPublicOrderStatus(String(req.params.token), number));
  }),
);

// Staff: all tables with their QR tokens (managers only, because the tokens are the keys).
tablesRouter.get(
  "/",
  ...managers,
  asyncHandler(async (_req, res) => {
    res.json(await listTables());
  }),
);

tablesRouter.post(
  "/",
  ...managers,
  validateBody(createTableSchema),
  asyncHandler(async (req, res) => {
    res.status(201).json(await addTable(req.body));
  }),
);

tablesRouter.post(
  "/:id/rotate",
  ...managers,
  asyncHandler(async (req, res) => {
    res.json(await newQrCode(parseNumber(req.params.id, "Invalid table id.")));
  }),
);