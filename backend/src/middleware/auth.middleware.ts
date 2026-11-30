import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../config/jwt";
import type { AuthUser, Role } from "../modules/auth/auth.types";
import { AppError } from "../utils/AppError";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";

  if (!token) {
    next(new AppError(401, "Please log in."));
    return;
  }

  try {
    const payload = jwt.verify(token, getJwtSecret()) as jwt.JwtPayload;

    const user: AuthUser = {
      id: Number(payload.sub),
      name: String(payload.name),
      role: payload.role as Role,
    };

    res.locals.user = user;
    next();
  } catch {
    next(new AppError(401, "Your session has expired. Please log in again."));
  }
}

export function requireRole(...roles: Role[]) {
  return (_req: Request, res: Response, next: NextFunction) => {
    const user = res.locals.user as AuthUser | undefined;

    if (!user || !roles.includes(user.role)) {
      next(new AppError(403, "You do not have access to this."));
      return;
    }

    next();
  };
}