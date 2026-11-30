import type { OtpChannel } from "./customers.types";

export interface ParsedIdentifier {
  identifier: string; // an email in lower case, or a phone number like 254712345678
  channel: OtpChannel;
}

export function parseIdentifier(raw: string): ParsedIdentifier | null {
  const value = raw.trim();

  if (value.includes("@")) {
    const email = value.toLowerCase();

    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return null;
    }

    return { identifier: email, channel: "EMAIL" };
  }

  let phone = value.replace(/[\s\-()]/g, "").replace(/^\+/, "");

  if (/^0\d{9}$/.test(phone)) phone = `254${phone.slice(1)}`;
  if (/^[17]\d{8}$/.test(phone)) phone = `254${phone}`;

  if (!/^254[17]\d{8}$/.test(phone)) {
    return null;
  }

  return { identifier: phone, channel: "SMS" };
}