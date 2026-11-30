function toInternational(raw: string): string {
  const digits = raw.replace(/\D/g, "");

  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0")) return `254${digits.slice(1)}`;

  return digits;
}

const number = toInternational(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "");

export const whatsappEnabled = /^254\d{9}$/.test(number);

// Returns the chat link, with an optional ready-typed message. Null when no valid number is set.
export function whatsappLink(message?: string): string | null {
  if (!whatsappEnabled) return null;

  const text = message ? `?text=${encodeURIComponent(message)}` : "";

  return `https://wa.me/${number}${text}`;
}