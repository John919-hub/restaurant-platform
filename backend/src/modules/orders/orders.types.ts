export const ORDER_STATUSES = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY",
  "OUT_FOR_DELIVERY",
  "COMPLETED",
  "CANCELLED",
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number];

export const ORDER_TYPES = ["PICKUP", "DELIVERY", "DINE_IN"] as const;

export type OrderType = (typeof ORDER_TYPES)[number];

export type PaymentStatus = "UNPAID" | "PAID";

export interface OrderLine {
  menuItemId: string;
  name: string;
  unitPrice: number;
  quantity: number;
}

export interface Order {
  number: number;
  customerName: string;
  customerEmail: string | null;
  phone: string;
  items: OrderLine[];
  total: number;
  type: OrderType;
  tableLabel: string | null;
  deliveryFee: number;
  deliveryAddress: string | null;
  promisedAt: string | null;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  createdAt: string;
}