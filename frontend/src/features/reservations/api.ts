export interface BookedReservation {
  id: number;
  tableLabel: string;
  partySize: number;
  startsAt: string;
}

interface ReservationInput {
  name: string;
  email?: string;
  phone: string;
  partySize: number;
  startsAt: string;
}

export async function bookTable(input: ReservationInput): Promise<BookedReservation> {
  let response: Response;

  try {
    response = await fetch("/api/reservations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
  } catch {
    throw new Error("Unable to reach the restaurant. Please try again.");
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Could not book your table.");
  }

  return {
    id: data.id,
    tableLabel: data.tableLabel,
    partySize: data.partySize,
    startsAt: data.startsAt,
  };
}

export async function cancelReservation(id: number, phone: string): Promise<void> {
  let response: Response;

  try {
    response = await fetch(`/api/reservations/${id}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
  } catch {
    throw new Error("Unable to reach the restaurant. Please try again.");
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Could not cancel your reservation.");
  }
}