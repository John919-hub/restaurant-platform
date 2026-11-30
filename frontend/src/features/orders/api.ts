export interface PlacedOrder {
  number: number;
  total: number;
}

interface OrderInput {
  customerName: string;
  customerEmail?: string;
  phone: string;
  type: "PICKUP" | "DELIVERY";
  deliveryAddress?: string;
  items: { menuItemId: string; quantity: number }[];
}

export async function submitOrder(input: OrderInput): Promise<PlacedOrder> {
  let response: Response;

  try {
    response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw new Error("Unable to reach the restaurant. Please try again.");
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Could not place your order.");
  }

  return { number: data.number, total: data.total };
}
