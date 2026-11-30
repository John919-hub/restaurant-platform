import { Router } from "express";
import { requireAuth } from "../../middleware/auth.middleware";
import { loginRateLimiter } from "../../middleware/rateLimit.middleware";
import { validateBody } from "../../middleware/validate.middleware";
import { asyncHandler } from "../../utils/asyncHandler";
import { loginSchema } from "./auth.schema";
import { login } from "./auth.service";

export const authRouter = Router();

authRouter.post(
  "/login",
  loginRateLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    res.json(await login(req.body));
  }),
);

authRouter.get("/me", requireAuth, (_req, res) => {
  res.json(res.locals.user);
});