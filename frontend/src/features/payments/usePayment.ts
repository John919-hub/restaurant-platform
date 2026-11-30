"use client";

import { useEffect, useRef, useState } from "react";
import { getPaymentStatus, startMpesa } from "./api";

type PaymentState = "idle" | "sending" | "waiting" | "paid" | "failed" | "timeout";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function usePayment(orderNumber: number) {
  const [state, setState] = useState<PaymentState>("idle");
  const [error, setError] = useState("");
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
    };
  }, []);

  async function pay(phone: string) {
    setError("");
    setState("sending");

    try {
      await startMpesa(orderNumber, phone.trim() || undefined);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the payment.");
      setState("idle");
      return;
    }

    setState("waiting");

    // Check every 3 seconds, for about 2 minutes.
    for (let i = 0; i < 40; i++) {
      await sleep(3000);

      if (!mounted.current) return;

      try {
        const status = await getPaymentStatus(orderNumber);

        if (status.paymentStatus === "PAID") {
          setState("paid");
          return;
        }

        if (status.attempt === "FAILED") {
          setError(status.message);
          setState("failed");
          return;
        }
      } catch {
        // A network blip: keep waiting.
      }
    }

    setState("timeout");
  }

  return { state, error, pay };
}