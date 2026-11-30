import { verify } from "argon2";
import jwt from "jsonwebtoken";
import { getJwtSecret } from "../../config/jwt";
import { AppError } from "../../utils/AppError";
import { findUserByEmail } from "./auth.repository";
import type { LoginInput } from "./auth.schema";

export async function login(input: LoginInput) {
  const user = await findUserByEmail(input.email);
  const valid = user ? await verify(user.password, input.password) : false;

  // Same message for both failures, so nobody can tell which emails have accounts.
  if (!user || !valid) {
    throw new AppError(401, "Wrong email or password.");
  }

  const token = jwt.sign({ name: user.name, role: user.role }, getJwtSecret(), {
    subject: String(user.id),
    expiresIn: "12h",
  });

  return { token, user: { id: user.id, name: user.name, role: user.role } };
}