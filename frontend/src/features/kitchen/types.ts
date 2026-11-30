export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY"
  | "OUT_FOR_DELIVERY"
  | "COMPLETED"
  | "CANCELLED";

export interface KitchenOrder {
  number: number;
  customerName: string;
  phone: string;
  total: number;
  type: "PICKUP" | "DELIVERY" | "DINE_IN";
  tableLabel: string | null;
  deliveryAddress: string | null;
  status: OrderStatus;
  paymentStatus: "UNPAID" | "PAID";
  createdAt: string;
  items: { menuItemId: string; name: string; unitPrice: number; quantity: number }[];
}