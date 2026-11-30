"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { cancelReservation } from "./api";

export function useCancelReservation() {
  const params = useSearchParams();
  const [number, setNumber] = useState(params.get("number") ?? "");
  const [phone, setPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  async function submit() {
    setError("");

    const id = Number(number);

    if (!Number.isInteger(id) || id < 1) {
      setError("Enter your reservation number.");
      return;
    }

    setSubmitting(true);

    try {
      await cancelReservation(id, phone);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not cancel your reservation.");
    } finally {
      setSubmitting(false);
    }
  }

  return { number, setNumber, phone, setPhone, submitting, error, done, submit };
}