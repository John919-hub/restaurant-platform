"use client";

import { useEffect, useState } from "react";
import { formatKSh } from "@/lib/format";
import { getOrderStatus } from "./api";

const STEPS = ["PENDING", "CONFIRMED", "PREPARING", "READY", "COMPLETED"];

const MESSAGE: Record<string, string> = {
  PENDING: "Sent to the kitchen. Waiting for confirmation.",
  CONFIRMED: "Confirmed by the kitchen.",
  PREPARING: "Being prepared.",
  READY: "Ready. It is on its way to your table.",
  COMPLETED: "Served. Enjoy your meal!",
  CANCELLED: "This order was cancelled. Please ask a member of staff.",
};

export function OrderTracker({ token, number, total }: { token: string; number: number; total: number }) {
  const [status, setStatus] = useState("PENDING");
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    let stopped = false;
    let timer: ReturnType<typeof setInterval> | undefined;

    async function load() {
      try {
        const result = await getOrderStatus(token, number);

        if (stopped) return;

        setStatus(result.status);
        setPaid(result.paymentStatus === "PAID");

        // Nothing more will change, so stop asking.
        if (result.status === "COMPLETED" || result.status === "CANCELLED") {
          clearInterval(timer);
        }
      } catch {
        // A short network problem: try again at the next check.
      }
    }

    load();
    timer = setInterval(load, 8000);

    return () => {
      stopped = true;
      clearInterval(timer);
    };
  }, [token, number]);

  const reached = STEPS.indexOf(status);
  const cancelled = status === "CANCELLED";

  return (
    <div className="rounded-xl bg-white p-4 shadow-md">
      <div className="flex items-center justify-between">
        <p className="font-bold">Order #{number}</p>
        <p className="font-semibold text-red-700">
          {formatKSh(total)}
          {paid ? " · Paid" : ""}
        </p>
      </div>

      <div className="mt-3 flex gap-1">
        {STEPS.map((step, index) => (
          <span
            key={step}
            className={`h-2 flex-1 rounded-full ${index <= reached ? "bg-green-600" : "bg-gray-200"}`}
          />
        ))}
      </div>

      <p className={`mt-2 text-sm ${cancelled ? "font-semibold text-red-700" : "text-gray-700"}`}>
        {MESSAGE[status] ?? status}
      </p>
    </div>
  );
}