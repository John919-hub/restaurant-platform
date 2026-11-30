import { createHmac } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../../config/jwt";
import { AppError } from "../../utils/AppError";

// A different key from the staff one, so a staff token can never pass as a customer token
// and the other way round.
function customerSecret(): string {
  return createHmac("sha256", getJwtSecret()).update("customer-session").digest("hex");
}

export function signCustomerToken(customer: { id: number; name: string }): string {
  return jwt.sign({ name: customer.name, kind: "customer" }, customerSecret(), {
    subject: String(customer.id),
    expiresIn: "14d",
  });
}

export function requireCustomer(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";

  if (!token) {
    next(new AppError(401, "Please sign in."));
    return;
  }

  try {
    const payload = jwt.verify(token, customerSecret()) as jwt.JwtPayload;

    if (payload.kind !== "customer") {
      throw new Error("Not a customer token");
    }

    res.locals.customer = { id: Number(payload.sub), name: String(payload.name) };
    next();
  } catch {
    next(new AppError(401, "Your session has expired. Please sign in again."));
  }
}