import type { Order } from "../orders/orders.types";

export interface Email {
  subject: string;
  text: string;
  html: string;
}

function whatsappNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "");

  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0")) return `254${digits.slice(1)}`;

  return digits;
}

export function supportContact() {
  return {
    email: process.env.SUPPORT_EMAIL ?? "",
    phone: process.env.SUPPORT_PHONE ?? "",
    whatsapp: whatsappNumber(process.env.SUPPORT_WHATSAPP ?? ""),
  };
}

export const esc = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const ksh = (amount: number) => `KSh ${amount.toLocaleString("en-KE")}`;

export const formatTime = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-KE", {
    timeZone: "Africa/Nairobi",
    hour: "2-digit",
    minute: "2-digit",
  });

const supportUrl = (order: Order) =>
  `${process.env.FRONTEND_URL ?? "http://localhost:3000"}/support?order=${order.number}`;

export function contactLines(): string[] {
  const { phone, email, whatsapp } = supportContact();
  const lines: string[] = [];

  if (phone) lines.push(`Support phone: ${phone}`);
  if (whatsapp) lines.push(`WhatsApp: https://wa.me/${whatsapp}`);
  if (email) lines.push(`Support email: ${email}`);

  return lines;
}

export function contactHtml(): string {
  const { phone, email, whatsapp } = supportContact();
  const parts: string[] = [];

  if (phone) parts.push(`Phone: <a href="tel:${esc(phone)}">${esc(phone)}</a>`);
  if (whatsapp) parts.push(`WhatsApp: <a href="https://wa.me/${esc(whatsapp)}">Chat with us</a>`);
  if (email) parts.push(`Email: <a href="mailto:${esc(email)}">${esc(email)}</a>`);

  return parts.length ? `<p>${parts.join("<br>")}</p>` : "";
}

export const wrap = (html: string) =>
  `<div style="font-family:Arial,sans-serif;font-size:15px;color:#1f2937;line-height:1.5">${html}</div>`;

const itemLines = (order: Order) =>
  order.items.map((i) => `${i.quantity} x ${i.name} - ${ksh(i.unitPrice * i.quantity)}`);

export function orderReceivedEmail(order: Order): Email {
  const delivery = order.type === "DELIVERY";
  const where = delivery ? `Delivery to: ${order.deliveryAddress ?? ""}` : "Pickup at the restaurant";
  const due = delivery && order.promisedAt ? `Expected delivery by ${formatTime(order.promisedAt)}.` : "";

  const text = [
    `Hello ${order.customerName},`,
    "",
    `We have received your order #${order.number}.`,
    "",
    ...itemLines(order),
    "",
    `Total: ${ksh(order.total)}`,
    where,
    due,
    "",
    ...contactLines(),
  ].join("\n");

  const html = wrap(
    `<p>Hello ${esc(order.customerName)},</p>` +
      `<p>We have received your order <strong>#${order.number}</strong>.</p>` +
      `<ul>${itemLines(order).map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` +
      `<p><strong>Total: ${esc(ksh(order.total))}</strong></p>` +
      `<p>${esc(where)}</p>` +
      (due ? `<p>${esc(due)}</p>` : "") +
      contactHtml(),
  );

  return { subject: `Order #${order.number} received`, text, html };
}

export function outForDeliveryEmail(order: Order): Email {
  const due = order.promisedAt ? `Expected by ${formatTime(order.promisedAt)}.` : "";

  const text = [
    `Hello ${order.customerName},`,
    "",
    `Your order #${order.number} is out for delivery to ${order.deliveryAddress ?? "your address"}.`,
    due,
    "",
    `If it has not arrived by then, tell us here: ${supportUrl(order)}`,
    ...contactLines(),
  ].join("\n");

  const html = wrap(
    `<p>Hello ${esc(order.customerName)},</p>` +
      `<p>Your order <strong>#${order.number}</strong> is out for delivery to ${esc(order.deliveryAddress ?? "your address")}.</p>` +
      (due ? `<p>${esc(due)}</p>` : "") +
      `<p>If it has not arrived by then, <a href="${esc(supportUrl(order))}">tell us here</a>.</p>` +
      contactHtml(),
  );

  return { subject: `Order #${order.number} is out for delivery`, text, html };
}

export function supportTeamEmail(order: Order, message: string): Email {
  const lines = [
    `Customer reports a late delivery.`,
    "",
    `Order: #${order.number}`,
    `Status: ${order.status}`,
    `Promised by: ${order.promisedAt ? formatTime(order.promisedAt) : "not recorded"}`,
    `Customer: ${order.customerName}`,
    `Phone: ${order.phone}`,
    `Email: ${order.customerEmail ?? "not given"}`,
    `Address: ${order.deliveryAddress ?? ""}`,
    "",
    `Message: ${message || "(none)"}`,
  ];

  return {
    subject: `LATE ORDER #${order.number} - ${order.customerName}`,
    text: lines.join("\n"),
    html: wrap(lines.map((l) => (l ? esc(l) : "<br>")).join("<br>")),
  };
}

export function supportAckEmail(order: Order): Email {
  const text = [
    `Hello ${order.customerName},`,
    "",
    `We received your message about order #${order.number} and our team will contact you shortly.`,
    "",
    ...contactLines(),
  ].join("\n");

  const html = wrap(
    `<p>Hello ${esc(order.customerName)},</p>` +
      `<p>We received your message about order <strong>#${order.number}</strong> and our team will contact you shortly.</p>` +
      contactHtml(),
  );

  return { subject: `We received your message about order #${order.number}`, text, html };
}