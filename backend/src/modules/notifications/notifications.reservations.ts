import type { Reservation } from "../reservations/reservations.types";
import { contactHtml, contactLines, esc, wrap, type Email } from "./notifications.templates";

const frontendUrl = () => process.env.FRONTEND_URL ?? "http://localhost:3000";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-KE", {
    timeZone: "Africa/Nairobi",
    dateStyle: "full",
    timeStyle: "short",
  });

const lengthMinutes = (r: Reservation) =>
  Math.round((new Date(r.endsAt).getTime() - new Date(r.startsAt).getTime()) / 60_000);

const cancelUrl = (r: Reservation) => `${frontendUrl()}/reservations/cancel?number=${r.id}`;

const details = (r: Reservation) => [
  `Reservation number: ${r.id}`,
  `Table: ${r.tableLabel} for ${r.partySize} guest${r.partySize === 1 ? "" : "s"}`,
  `Date and time: ${when(r.startsAt)}`,
  `The table is held for ${lengthMinutes(r)} minutes.`,
];

export function reservationReceivedEmail(r: Reservation): Email {
  const text = [
    `Hello ${r.name},`,
    "",
    "We have received your reservation request. It is NOT confirmed yet.",
    "We are holding the table for you, and we will email you again as soon as it is confirmed.",
    "",
    ...details(r),
    "",
    `Changed your mind? Cancel here: ${cancelUrl(r)}`,
    ...contactLines(),
  ].join("\n");

  const html = wrap(
    `<p>Hello ${esc(r.name)},</p>` +
      `<p><strong>We have received your reservation request. It is not confirmed yet.</strong></p>` +
      `<p>We are holding the table for you, and we will email you again as soon as it is confirmed.</p>` +
      `<ul>${details(r).map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` +
      `<p>Changed your mind? <a href="${esc(cancelUrl(r))}">Cancel this request</a>.</p>` +
      contactHtml(),
  );

  return { subject: `Reservation request #${r.id} received`, text, html };
}

export function reservationConfirmedEmail(r: Reservation): Email {
  const text = [
    `Hello ${r.name},`,
    "",
    "Good news: your table is confirmed.",
    "",
    ...details(r),
    "",
    `Need to cancel? Use this link: ${cancelUrl(r)}`,
    ...contactLines(),
  ].join("\n");

  const html = wrap(
    `<p>Hello ${esc(r.name)},</p>` +
      `<p><strong>Good news: your table is confirmed.</strong></p>` +
      `<ul>${details(r).map((l) => `<li>${esc(l)}</li>`).join("")}</ul>` +
      `<p>Need to cancel? <a href="${esc(cancelUrl(r))}">Cancel this reservation</a>.</p>` +
      contactHtml(),
  );

  return { subject: `Table reservation #${r.id} confirmed`, text, html };
}

export function reservationCancelledEmail(
  r: Reservation,
  by: "customer" | "restaurant",
  wasPending = false,
): Email {
  const declined = by === "restaurant" && wasPending;

  const reason =
    by === "customer"
      ? "As you asked, your reservation has been cancelled."
      : declined
        ? "We are sorry, but we could not accept your reservation request for that time."
        : "We are sorry, but we had to cancel your reservation.";

  const rebook = `${frontendUrl()}/reservations`;

  const text = [
    `Hello ${r.name},`,
    "",
    reason,
    "",
    `Reservation number: ${r.id}`,
    `Was for: ${when(r.startsAt)}, table ${r.tableLabel}`,
    "",
    `You can book another time here: ${rebook}`,
    ...contactLines(),
  ].join("\n");

  const html = wrap(
    `<p>Hello ${esc(r.name)},</p>` +
      `<p>${esc(reason)}</p>` +
      `<p>Reservation number: <strong>${r.id}</strong><br>` +
      `Was for: ${esc(when(r.startsAt))}, table ${esc(r.tableLabel)}</p>` +
      `<p><a href="${esc(rebook)}">Book another time</a></p>` +
      contactHtml(),
  );

  const subject = declined
    ? `Table reservation #${r.id} could not be confirmed`
    : `Table reservation #${r.id} cancelled`;

  return { subject, text, html };
}