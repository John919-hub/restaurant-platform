import { Router } from "express";
import { customerAuthRateLimiter } from "../../middleware/rateLimit.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { loginSchema, registerSchema, verifySchema } from "./customers.schema";
import { getCustomer, requestCode, verifyCode } from "./customers.service";
import { requireCustomer } from "./customers.session";

export const customersRouter = Router();

customersRouter.post(
  "/register",
  customerAuthRateLimiter,
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    res.status(202).json(await requestCode(req.body.identifier, "REGISTER", req.body.name));
  }),
);

customersRouter.post(
  "/login",
  customerAuthRateLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    res.status(202).json(await requestCode(req.body.identifier, "LOGIN"));
  }),
);

customersRouter.post(
  "/verify",
  customerAuthRateLimiter,
  validateBody(verifySchema),
  asyncHandler(async (req, res) => {
    res.json(await verifyCode(req.body.identifier, req.body.code));
  }),
);

customersRouter.get(
  "/me",
  requireCustomer,
  asyncHandler(async (_req, res) => {
    res.json(await getCustomer(res.locals.customer.id));
  }),
);