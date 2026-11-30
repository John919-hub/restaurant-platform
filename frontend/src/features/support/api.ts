export interface SupportContact {
  email: string;
  phone: string;
}

export async function getSupportContact(): Promise<SupportContact> {
  const response = await fetch("/api/support");

  if (!response.ok) {
    throw new Error("Could not load support details.");
  }

  return response.json();
}

export async function reportLateOrder(input: {
  orderNumber: number;
  phone: string;
  message: string;
}): Promise<void> {
  let response: Response;

  try {
    response = await fetch("/api/support/late", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw new Error("Unable to reach the restaurant. Please try again.");
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Could not send your message.");
  }
}