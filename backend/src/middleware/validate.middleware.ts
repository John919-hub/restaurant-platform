import type { NextFunction, Request, Response } from "express";
import type { ZodType } from "zod";
import { AppError } from "../utils/AppError";

export function validateBody<T>(schema: ZodType<T, any, any>) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body ?? {});

    if (!result.success) {
      next(new AppError(400, result.error.issues[0]?.message ?? "Invalid request."));
      return;
    }

    req.body = result.data;
    next();
  };
}