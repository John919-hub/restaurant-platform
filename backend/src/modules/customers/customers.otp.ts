import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

export const OTP_TTL_MINUTES = 5;
export const MAX_ATTEMPTS = 5;
export const RESEND_COOLDOWN_SECONDS = 60;
export const MAX_CODES_PER_HOUR = 5;

export function otpLength(): number {
  const length = Number(process.env.OTP_LENGTH);

  return Number.isInteger(length) && length >= 6 && length <= 8 ? length : 6;
}

// A random code from Node's cryptographic generator, padded with leading zeros.
export function generateCode(): string {
  const length = otpLength();

  return String(randomInt(0, 10 ** length)).padStart(length, "0");
}

function secret(): string {
  const value = process.env.OTP_SECRET;

  if (!value || value.length < 32) {
    throw new Error("OTP_SECRET must be set in .env (at least 32 characters)");
  }

  return value;
}

// An HMAC with a server-side secret. A 6 to 8 digit code has few possibilities, so a plain hash
// could be cracked in seconds if the table leaked. Without the secret, a leaked table is useless.
export function hashCode(identifier: string, purpose: string, code: string): string {
  return createHmac("sha256", secret()).update(`${identifier}|${purpose}|${code}`).digest("hex");
}

export function codesMatch(
  expectedHash: string,
  identifier: string,
  purpose: string,
  code: string,
): boolean {
  if (!/^[a-f0-9]{64}$/i.test(expectedHash)) {
    return false;
  }

  const actual = Buffer.from(
    hashCode(identifier, purpose, code),
    "hex"
  );

  const expected = Buffer.from(expectedHash, "hex");

  return timingSafeEqual(actual, expected);
}
