import { AppError } from "../../utils/AppError";
import {
  notifyReservationCancelled,
  notifyReservationConfirmed,
  notifyReservationReceived,
} from "../notifications/notifications.service";
import type { CreateReservationInput } from "./reservations.schema";
import {
  createReservationIfFree,
  findReservationById,
  findUpcomingReservations,
  updateReservationStatus,
} from "./reservations.repository";
import type { Reservation } from "./reservations.types";

const DURATION_MINUTES = 90;
const MIN_NOTICE_MINUTES = 30;
const CANCELLABLE = ["PENDING", "CONFIRMED"];

function normalizePhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0")) return `254${digits.slice(1)}`;

  return digits;
}

export async function bookTable(input: CreateReservationInput) {
  if (input.startsAt.getTime() < Date.now() + MIN_NOTICE_MINUTES * 60_000) {
    throw new AppError(400, `Please choose a time at least ${MIN_NOTICE_MINUTES} minutes from now.`);
  }

  const endsAt = new Date(input.startsAt.getTime() + DURATION_MINUTES * 60_000);
  let reservation: Reservation | null = null;

  try {
    reservation = await createReservationIfFree({
      ...input,
      email: input.email ?? null,
      endsAt,
    });
  } catch (err) {
    // P2034 means two bookings collided at the same moment.
    if (typeof err === "object" && err !== null && (err as { code?: string }).code === "P2034") {
      throw new AppError(409, "That time was just taken. Please try again.");
    }

    throw err;
  }

  if (!reservation) {
    throw new AppError(409, "No table is free at that time. Please try another time.");
  }

  // Sent in the background. A mail problem never fails the booking.
  notifyReservationReceived(reservation);

  return reservation;
}

export const listUpcoming = () => findUpcomingReservations();

export async function confirmReservation(id: number) {
  const reservation = await findReservationById(id);

  if (!reservation) {
    throw new AppError(404, "Reservation not found.");
  }

  if (reservation.status !== "PENDING") {
    throw new AppError(409, "Only pending reservations can be confirmed.");
  }

  if (new Date(reservation.startsAt).getTime() < Date.now()) {
    throw new AppError(400, "This reservation time has passed. Please decline it instead.");
  }

  const updated = await updateReservationStatus(id, "CONFIRMED");

  notifyReservationConfirmed(updated);

  return updated;
}

async function cancel(reservation: Reservation, by: "customer" | "restaurant") {
  if (reservation.status === "CANCELLED") {
    throw new AppError(409, "This reservation is already cancelled.");
  }

  if (!CANCELLABLE.includes(reservation.status)) {
    throw new AppError(400, "This reservation can no longer be cancelled.");
  }

  const wasPending = reservation.status === "PENDING";
  const updated = await updateReservationStatus(reservation.id, "CANCELLED");

  notifyReservationCancelled(updated, by, wasPending);

  return updated;
}

export async function cancelReservationAsStaff(id: number) {
  const reservation = await findReservationById(id);

  if (!reservation) {
    throw new AppError(404, "Reservation not found.");
  }

  return cancel(reservation, "restaurant");
}

export async function cancelReservationAsCustomer(id: number, phone: string) {
  const reservation = await findReservationById(id);

  // The number and phone must match. The message is the same for both failures,
  // so it does not reveal which reservations exist.
  if (!reservation || normalizePhone(reservation.phone) !== normalizePhone(phone)) {
    throw new AppError(404, "We could not find a reservation with those details.");
  }

  if (new Date(reservation.startsAt).getTime() < Date.now()) {
    throw new AppError(400, "This reservation time has passed. Please call us.");
  }

  return cancel(reservation, "customer");
}