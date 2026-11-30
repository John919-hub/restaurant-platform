export interface TableInfo {
  id: number;
  label: string;
  seats: number;
  qrToken: string;
}

export interface PlacedTableOrder {
  number: number;
  total: number;
}

export interface TableOrderStatus {
  status: string;
  paymentStatus: string;
}

export class AuthError extends Error {}

async function readJson(response: Response) {
  return response.json().catch(() => null);
}

// ---------- Customer ----------

export async function getPublicTable(token: string): Promise<{ label: string }> {
  const response = await fetch(`/api/tables/public/${encodeURIComponent(token)}`, { cache: "no-store" });
  const data = await readJson(response);

  if (!response.ok) {
    throw new Error(data?.error ?? "This QR code is not valid. Please ask a member of staff.");
  }

  return data;
}

export async function placeTableOrder(input: {
  token: string;
  name: string;
  phone: string;
  items: { menuItemId: string; quantity: number }[];
}): Promise<PlacedTableOrder> {
  let response: Response;

  try {
    response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "DINE_IN",
        tableToken: input.token,
        customerName: input.name.trim() || undefined,
        phone: input.phone,
        items: input.items,
      }),
    });
  } catch {
    throw new Error("Unable to reach the restaurant. Please try again.");
  }

  const data = await readJson(response);

  if (!response.ok) {
    throw new Error(data?.error ?? "Could not send your order.");
  }

  return { number: data.number, total: data.total };
}

export async function getOrderStatus(token: string, number: number): Promise<TableOrderStatus> {
  const response = await fetch(
    `/api/tables/public/${encodeURIComponent(token)}/orders/${number}`,
    { cache: "no-store" },
  );

  if (!response.ok) {
    throw new Error("Could not check the order.");
  }

  return response.json();
}

// ---------- Staff ----------

async function staffRequest<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  let response: Response;

  try {
    response = await fetch(path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new Error("Unable to reach the restaurant. Please try again.");
  }

  const data = await readJson(response);

  if (response.status === 401) throw new AuthError("Please log in.");

  if (response.status === 403) {
    throw new Error("Only managers can manage tables and QR codes.");
  }

  if (!response.ok) {
    throw new Error(data?.error ?? `Request failed (error ${response.status}).`);
  }

  return data as T;
}

export const listTables = () => staffRequest<TableInfo[]>("/api/tables");

export const createTable = (label: string, seats: number) =>
  staffRequest<TableInfo>("/api/tables", "POST", { label, seats });

export const newQrCode = (id: number) => staffRequest<TableInfo>(`/api/tables/${id}/rotate`, "POST");