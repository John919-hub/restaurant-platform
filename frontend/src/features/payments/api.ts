export interface PaymentStatus {
  paymentStatus: "UNPAID" | "PAID";
  attempt: "NONE" | "PENDING" | "PAID" | "FAILED";
  message: string;
}

export async function startMpesa(orderNumber: number, phone?: string): Promise<void> {
  let response: Response;

  try {
    response = await fetch("/api/payments/mpesa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, phone }),
    });
  } catch {
    throw new Error("Unable to reach the restaurant. Please try again.");
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new Error(data?.error ?? "Could not start the payment.");
  }
}

export async function getPaymentStatus(orderNumber: number): Promise<PaymentStatus> {
  const response = await fetch(`/api/payments/${orderNumber}/status`, { cache: "no-store" });

  if (!response.ok) {
    throw new Error("Could not check the payment.");
  }

  return response.json();
}