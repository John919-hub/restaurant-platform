import { timingSafeEqual } from "node:crypto";
import { Router } from "express";
import { paymentRateLimiter } from "../../middleware/rateLimit.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { AppError } from "../../utils/AppError";
import { asyncHandler } from "../../utils/asyncHandler";
import { startPaymentSchema } from "./payments.schema";
import { getOrderPaymentStatus, handleMpesaCallback, startMpesaPayment } from "./payments.service";

export const paymentsRouter = Router();

function secretMatches(given: string): boolean {
  const expected = process.env.MPESA_CALLBACK_SECRET ?? "";
  const a = Buffer.from(given);
  const b = Buffer.from(expected);

  return expected.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}

paymentsRouter.post(
  "/mpesa/stk",
  paymentRateLimiter,
  validateBody(startPaymentSchema),
  asyncHandler(async (req, res) => {
    res.status(202).json(await startMpesaPayment(req.body.orderNumber, req.body.phone));
  }),
);

// Safaricom calls this. The secret in the address keeps strangers out.
paymentsRouter.post(
  "/mpesa/callback/:secret",
  asyncHandler(async (req, res) => {
    if (!secretMatches(String(req.params.secret))) {
      res.status(404).json({ error: "Route not found." });
      return;
    }

    await handleMpesaCallback(req.body);
    res.json({ ResultCode: 0, ResultDesc: "Accepted" });
  }),
);

paymentsRouter.get(
  "/order/:number/status",
  asyncHandler(async (req, res) => {
    const number = Number(String(req.params.number));

    if (!Number.isInteger(number)) {
      throw new AppError(400, "Invalid order number.");
    }

    res.json(await getOrderPaymentStatus(number));
  }),
);