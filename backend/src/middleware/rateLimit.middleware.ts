import { rateLimit } from "express-rate-limit";
import { AppError } from "../utils/AppError";

// Counts failed login attempts per email: 5 failures, then a 15 minute wait.
export const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => String(req.body?.email ?? "").trim().toLowerCase() || "no-email",
  handler: (_req, _res, next) => {
    next(new AppError(429, "Too many login attempts. Please try again in 15 minutes."));
  },
});

// At most 3 support messages per order per hour, so nobody can flood the support inbox.
export const supportRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 3,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `order-${String(req.body?.orderNumber ?? "none")}`,
  handler: (_req, _res, next) => {
    next(new AppError(429, "You have already sent several messages about this order. Please call us."));
  },
});

// At most 5 cancel attempts per reservation per hour, so phone numbers cannot be guessed.
export const cancelRateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `reservation-${String(req.params?.id ?? "none")}`,
  handler: (_req, _res, next) => {
    next(new AppError(429, "Too many attempts for this reservation. Please call us."));
  },
});


// At most 5 payment requests per order per 15 minutes.
export const paymentRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `order-${String(req.body?.orderNumber ?? "none")}`,
  handler: (_req, _res, next) => {
    next(new AppError(429, "Too many payment attempts for this order. Please wait a few minutes or call us."));
  },
});

// At most 20 sign-in requests per email or phone per 15 minutes.
export const customerAuthRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) =>
    `customer-${String(req.body?.identifier ?? "none").trim().toLowerCase()}`,
  handler: (_req, _res, next) => {
    next(new AppError(429, "Too many attempts. Please wait a few minutes and try again."));
  },
});

// Customers at one table share this limit (the order tracker checks every 8 seconds).
export const tableTokenRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 1000,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => `table-${String(req.params?.token ?? "none")}`,
  handler: (_req, _res, next) => {
    next(new AppError(429, "Too many requests for this table. Please wait a moment."));
  },
});