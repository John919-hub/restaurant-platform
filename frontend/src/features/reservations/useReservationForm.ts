"use client";

import { useState } from "react";
import { bookTable, type BookedReservation } from "./api";

export function useReservationForm() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [partySize, setPartySize] = useState("2");
  const [startsAt, setStartsAt] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [booked, setBooked] = useState<BookedReservation | null>(null);
  const [confirmationEmail, setConfirmationEmail] = useState("");

  async function submit() {
    setError("");

    if (!startsAt) {
      setError("Please choose a date and time.");
      return;
    }

    setSubmitting(true);

    try {
      const trimmed = email.trim();

      const result = await bookTable({
        name,
        email: trimmed || undefined,
        phone,
        partySize: Number(partySize),
        startsAt: new Date(startsAt).toISOString(),
      });

      setBooked(result);
      setConfirmationEmail(trimmed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not book your table.");
    } finally {
      setSubmitting(false);
    }
  }

  function reset() {
    setBooked(null);
    setConfirmationEmail("");
  }

  return {
    name,
    setName,
    email,
    setEmail,
    phone,
    setPhone,
    partySize,
    setPartySize,
    startsAt,
    setStartsAt,
    submitting,
    error,
    booked,
    confirmationEmail,
    submit,
    reset,
  };
}