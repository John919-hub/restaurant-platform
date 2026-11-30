"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { getSupportContact, reportLateOrder, type SupportContact } from "./api";

export function useSupportForm() {
  const params = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get("order") ?? "");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const [contact, setContact] = useState<SupportContact | null>(null);

  useEffect(() => {
    getSupportContact()
      .then(setContact)
      .catch(() => setContact(null));
  }, []);

  async function submit() {
    setError("");

    const number = Number(orderNumber);

    if (!Number.isInteger(number) || number < 1) {
      setError("Enter your order number.");
      return;
    }

    setSubmitting(true);

    try {
      await reportLateOrder({ orderNumber: number, phone, message });
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your message.");
    } finally {
      setSubmitting(false);
    }
  }

  return {
    orderNumber,
    setOrderNumber,
    phone,
    setPhone,
    message,
    setMessage,
    submitting,
    error,
    sent,
    contact,
    submit,
  };
}