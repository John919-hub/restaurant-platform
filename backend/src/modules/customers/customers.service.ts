import { AppError } from "../../utils/AppError";
import { deliverOtp } from "../notifications/notifications.otp";
import { parseIdentifier } from "./customers.identifier";
import {
  MAX_ATTEMPTS,
  MAX_CODES_PER_HOUR,
  OTP_TTL_MINUTES,
  RESEND_COOLDOWN_SECONDS,
  codesMatch,
  generateCode,
  hashCode,
} from "./customers.otp";
import * as repo from "./customers.repository";
import { signCustomerToken } from "./customers.session";
import type { OtpChannel, OtpPurpose } from "./customers.types";

const BAD_FORMAT = "Enter a valid email address or Kenyan phone number, e.g. 0712345678.";
const BAD_CODE = "That code is incorrect or has expired. Please request a new one.";
const TOO_MANY = "Too many wrong attempts. Please request a new code.";

const isUniqueError = (err: unknown) =>
  typeof err === "object" && err !== null && (err as { code?: string }).code === "P2002";

function parseOrFail(raw: string) {
  const parsed = parseIdentifier(raw);

  if (!parsed) {
    throw new AppError(400, BAD_FORMAT);
  }

  return parsed;
}

export async function requestCode(raw: string, purpose: OtpPurpose, name?: string) {
  const { identifier, channel } = parseOrFail(raw);

  // The same answer whatever happens below, so this form cannot be used to find out
  // who has an account.
  const reply = {
    message: `If the details are right, a code is on its way. It expires in ${OTP_TTL_MINUTES} minutes.`,
    cooldownSeconds: RESEND_COOLDOWN_SECONDS,
  };

  void repo.deleteOldOtps().catch(() => undefined);

  // Signing in needs an existing account. Registering always continues.
  if (purpose === "LOGIN" && !(await repo.findCustomerByIdentifier(channel, identifier))) {
    return reply;
  }

  const latest = await repo.findLatestOtp(identifier);

  if (latest && Date.now() - latest.createdAt.getTime() < RESEND_COOLDOWN_SECONDS * 1000) {
    return reply;
  }

  const hourAgo = new Date(Date.now() - 60 * 60 * 1000);

  if ((await repo.countOtpsSince(identifier, hourAgo)) >= MAX_CODES_PER_HOUR) {
    return reply;
  }

  const code = generateCode();

  await repo.saveOtp({
    identifier,
    channel,
    purpose,
    pendingName: purpose === "REGISTER" ? (name ?? null) : null,
    codeHash: hashCode(identifier, purpose, code),
    expiresAt: new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000),
  });

  // Sent in the background, so the answer takes the same time whether or not an account exists.
  void deliverOtp({ channel, identifier, code, minutes: OTP_TTL_MINUTES }).catch((err) => {
    console.error("Could not send the verification code:", err);
  });

  return reply;
}

async function createOrFindCustomer(channel: OtpChannel, identifier: string, name: string) {
  try {
    return await repo.createCustomer(channel, identifier, name);
  } catch (err) {
    // Two verifications at the same moment: the other one created the account first.
    if (isUniqueError(err)) {
      const existing = await repo.findCustomerByIdentifier(channel, identifier);

      if (existing) return existing;
    }

    throw err;
  }
}

export async function verifyCode(raw: string, code: string) {
  const { identifier, channel } = parseOrFail(raw);
  const otp = await repo.findLatestOtp(identifier);

  if (!otp || otp.consumedAt || otp.expiresAt.getTime() <= Date.now()) {
    throw new AppError(400, BAD_CODE);
  }

  if (otp.attempts >= MAX_ATTEMPTS) {
    throw new AppError(429, TOO_MANY);
  }

  // Count this guess first, in one step, so parallel guesses cannot get extra tries.
  if (!(await repo.useAttempt(otp.id))) {
    throw new AppError(429, TOO_MANY);
  }

  if (!codesMatch(otp.codeHash, otp.identifier, otp.purpose, code)) {
    const left = MAX_ATTEMPTS - (otp.attempts + 1);

    throw new AppError(
      400,
      left > 0 ? `Incorrect code. ${left} ${left === 1 ? "attempt" : "attempts"} left.` : TOO_MANY,
    );
  }

  // One use only: whoever flips this switch first wins.
  if (!(await repo.consumeOtp(otp.id))) {
    throw new AppError(400, BAD_CODE);
  }

  let customer = await repo.findCustomerByIdentifier(channel, identifier);

  if (!customer) {
    if (otp.purpose !== "REGISTER" || !otp.pendingName) {
      throw new AppError(400, BAD_CODE);
    }

    customer = await createOrFindCustomer(channel, identifier, otp.pendingName);
  }

  await repo.markLogin(customer.id);

  return { token: signCustomerToken(customer), customer };
}

export async function getCustomer(id: number) {
  const customer = await repo.findCustomerById(id);

  if (!customer) {
    throw new AppError(401, "Please sign in.");
  }

  return customer;
}