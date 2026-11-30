import { prisma } from "../../config/database";
import { MAX_ATTEMPTS } from "./customers.otp"; 
import type { Customer, OtpChannel, OtpPurpose } from "./customers.types";

interface CustomerRow {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
}

const toCustomer = (row: CustomerRow): Customer => ({
  id: row.id,
  name: row.name,
  email: row.email,
  phone: row.phone,
});

export async function findCustomerByIdentifier(
  channel: OtpChannel,
  identifier: string,
): Promise<Customer | null> {
  const row =
    channel === "EMAIL"
      ? await prisma.customer.findUnique({ where: { email: identifier } })
      : await prisma.customer.findUnique({ where: { phone: identifier } });

  return row ? toCustomer(row) : null;
}

export async function findCustomerById(id: number): Promise<Customer | null> {
  const row = await prisma.customer.findUnique({ where: { id } });

  return row ? toCustomer(row) : null;
}

export async function createCustomer(
  channel: OtpChannel,
  identifier: string,
  name: string,
): Promise<Customer> {
  const row = await prisma.customer.create({
    data: channel === "EMAIL" ? { name, email: identifier } : { name, phone: identifier },
  });

  return toCustomer(row);
}

export const markLogin = (id: number) =>
  prisma.customer.update({ where: { id }, data: { lastLoginAt: new Date() } });

export const saveOtp = (data: {
  identifier: string;
  channel: OtpChannel;
  purpose: OtpPurpose;
  pendingName: string | null;
  codeHash: string;
  expiresAt: Date;
}) => prisma.otpCode.create({ data });

// The newest code for this email or phone is the only one that can be used.
export const findLatestOtp = (identifier: string) =>
  prisma.otpCode.findFirst({ where: { identifier }, orderBy: { createdAt: "desc" } });

export const countOtpsSince = (identifier: string, since: Date) =>
  prisma.otpCode.count({ where: { identifier, createdAt: { gte: since } } });

// Counts one guess, in one step, and only while the code is still usable.
// Parallel guesses therefore cannot get more than MAX_ATTEMPTS tries in total.
export async function useAttempt(id: number): Promise<boolean> {
  const result = await prisma.otpCode.updateMany({
    where: { id, consumedAt: null, expiresAt: { gt: new Date() }, attempts: { lt: MAX_ATTEMPTS } },
    data: { attempts: { increment: 1 } },
  });

  return result.count === 1;
}

// One use only: the first request to flip this switch wins.
export async function consumeOtp(id: number): Promise<boolean> {
  const result = await prisma.otpCode.updateMany({
    where: { id, consumedAt: null },
    data: { consumedAt: new Date() },
  });

  return result.count === 1;
}

export const deleteOldOtps = () =>
  prisma.otpCode.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } });