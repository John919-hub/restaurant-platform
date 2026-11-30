import { AppError } from "../../utils/AppError";
import type { Order } from "../orders/orders.types";
import type { Reservation } from "../reservations/reservations.types";
import { lowStockEmail, type LowStockItem } from "./notifications.inventory";
import { sendMail } from "./notifications.mailer";
import {
  reservationCancelledEmail,
  reservationConfirmedEmail,
  reservationReceivedEmail,
} from "./notifications.reservations";
import {
  orderReceivedEmail,
  outForDeliveryEmail,
  supportAckEmail,
  supportContact,
  supportTeamEmail,
  type Email,
} from "./notifications.templates";

// Fire and forget: a mail problem is logged but never breaks the order flow.
function sendInBackground(to: string, email: Email, label: string) {
  void sendMail({ to, ...email }).catch((err) => {
    console.error(`Could not send the ${label} email:`, err);
  });
}

export function notifyOrderReceived(order: Order) {
  if (order.customerEmail) {
    sendInBackground(order.customerEmail, orderReceivedEmail(order), "order received");
  }
}

export function notifyOutForDelivery(order: Order) {
  if (order.customerEmail) {
    sendInBackground(order.customerEmail, outForDeliveryEmail(order), "out for delivery");
  }
}

export function notifyReservationReceived(reservation: Reservation) {
  if (reservation.email) {
    sendInBackground(reservation.email, reservationReceivedEmail(reservation), "reservation request");
  }
}

export function notifyReservationConfirmed(reservation: Reservation) {
  if (reservation.email) {
    sendInBackground(reservation.email, reservationConfirmedEmail(reservation), "reservation confirmed");
  }
}

export function notifyReservationCancelled(
  reservation: Reservation,
  by: "customer" | "restaurant",
  wasPending = false,
) {
  if (reservation.email) {
    sendInBackground(
      reservation.email,
      reservationCancelledEmail(reservation, by, wasPending),
      "reservation cancelled",
    );
  }
}

export async function sendSupportEmails(order: Order, message: string) {
  const { email } = supportContact();

  if (!email) {
    throw new AppError(503, "Support email is not set up. Please call us instead.");
  }

  try {
    await sendMail({
      to: email,
      replyTo: order.customerEmail ?? undefined,
      ...supportTeamEmail(order, message),
    });
  } catch (err) {
    console.error("Could not send the support email:", err);
    throw new AppError(502, "We could not send your message. Please call us instead.");
  }

  if (order.customerEmail) {
    sendInBackground(order.customerEmail, supportAckEmail(order), "support acknowledgement");
  }
}

export function notifyLowStock(items: LowStockItem[]) {
  const to = process.env.INVENTORY_ALERT_EMAIL || process.env.SUPPORT_EMAIL;

  if (!to) {
    console.warn(
      "Low stock, but no INVENTORY_ALERT_EMAIL or SUPPORT_EMAIL is set:",
      items.map((i) => i.name).join(", "),
    );
    return;
  }

  sendInBackground(to, lowStockEmail(items), "low stock");
}