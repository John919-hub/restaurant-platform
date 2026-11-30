"use client";

import { useState } from "react";
import { formatKSh } from "@/lib/format";
import { usePayment } from "./usePayment";

interface PayWithMpesaProps {
  orderNumber: number;
  total: number;
  defaultPhone: string;
}

export function PayWithMpesa({ orderNumber, total, defaultPhone }: PayWithMpesaProps) {
  const { state, error, pay } = usePayment(orderNumber);
  const [phone, setPhone] = useState(defaultPhone);

  if (state === "paid") {
    return <p className="mt-3 font-semibold text-green-700">Payment received. Thank you!</p>;
  }

  const busy = state === "sending" || state === "waiting";

  return (
    <div className="mt-3 space-y-2">
      <label className="block text-sm font-semibold">M-Pesa number</label>
      <input
        type="tel"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        disabled={busy}
        placeholder="0712345678"
        className="w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 disabled:bg-gray-100"
      />

      {state === "waiting" && (
        <p className="text-sm">Waiting for payment. Check your phone and enter your M-Pesa PIN.</p>
      )}
      {state === "failed" && <p className="text-sm text-red-700">{error} You can try again.</p>}
      {state === "timeout" && (
        <p className="text-sm text-red-700">
          We have not received the payment yet. If money was taken from your account, please contact
          support with order number {orderNumber}.
        </p>
      )}
      {state === "idle" && error && <p className="text-sm text-red-700">{error}</p>}

      <button
        type="button"
        onClick={() => pay(phone)}
        disabled={busy}
        className="w-full rounded-lg bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-800 disabled:bg-gray-300"
      >
        {state === "sending"
          ? "Sending request..."
          : state === "waiting"
            ? "Waiting..."
            : `Pay ${formatKSh(total)} with M-Pesa`}
      </button>
    </div>
  );
}