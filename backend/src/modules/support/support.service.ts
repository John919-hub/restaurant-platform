import { AppError } from "../../utils/AppError";
import { sendSupportEmails } from "../notifications/notifications.service";
import { formatTime, supportContact } from "../notifications/notifications.templates";
import { findOrderByNumber } from "../orders/orders.repository";
import type { LateOrderInput } from "./support.schema";

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0")) return `254${digits.slice(1)}`;

  return digits;
}

export const getSupportContact = () => supportContact();

export async function reportLateOrder(input: LateOrderInput) {
  const order = await findOrderByNumber(input.orderNumber);

  // The order number and phone must match, so people cannot report other people's orders.
  // The message is the same for both cases, so it does not reveal which orders exist.
  if (!order || normalizePhone(order.phone) !== normalizePhone(input.phone)) {
    throw new AppError(404, "We could not find an order with those details.");
  }

  if (order.type !== "DELIVERY") {
    throw new AppError(400, "This form is for delivery orders only. Please call us.");
  }

  if (order.status === "COMPLETED" || order.status === "CANCELLED") {
    throw new AppError(400, "This order is already closed.");
  }

  if (!order.promisedAt) {
    throw new AppError(400, "This order has no delivery time on record. Please call us.");
  }

  if (Date.now() < new Date(order.promisedAt).getTime()) {
    throw new AppError(400, `Your order is not late yet. It is due by ${formatTime(order.promisedAt)}.`);
  }

  await sendSupportEmails(order, input.message);

  return {
    message: "Your message has been sent. Our team will contact you shortly.",
    ...supportContact(),
  };
}