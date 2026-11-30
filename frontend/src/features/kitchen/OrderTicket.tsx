import { formatKSh } from "@/lib/format";
import type { KitchenOrder, OrderStatus } from "./types";

function getNextStep(order: KitchenOrder): { next: OrderStatus; label: string } | null {
  switch (order.status) {
    case "PENDING":
      return { next: "CONFIRMED", label: "Confirm" };
    case "CONFIRMED":
      return { next: "PREPARING", label: "Start preparing" };
    case "PREPARING":
      return { next: "READY", label: "Mark ready" };
    case "READY":
      if (order.type === "DELIVERY") return { next: "OUT_FOR_DELIVERY", label: "Send out for delivery" };
      if (order.type === "DINE_IN") return { next: "COMPLETED", label: "Mark served" };
      return { next: "COMPLETED", label: "Complete" };
    case "OUT_FOR_DELIVERY":
      return { next: "COMPLETED", label: "Mark delivered" };
    default:
      return null;
  }
}

const cancellable: OrderStatus[] = ["PENDING", "CONFIRMED", "PREPARING"];

interface OrderTicketProps {
  order: KitchenOrder;
  onChange: (number: number, status: OrderStatus) => void;
}

export function OrderTicket({ order, onChange }: OrderTicketProps) {
  const step = getNextStep(order);
  const time = new Date(order.createdAt).toLocaleTimeString("en-KE", {
    hour: "2-digit",
    minute: "2-digit",
  });

  const where =
    order.type === "DELIVERY"
      ? `Delivery: ${order.deliveryAddress}`
      : order.type === "DINE_IN"
        ? "Dine-in"
        : "Pickup";

  return (
    <div className="rounded-xl bg-white p-5 shadow-md">
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-xl font-bold">Order #{order.number}</h3>
        <span className="rounded-full bg-orange-100 px-3 py-1 text-sm text-orange-700">
          {order.status}
        </span>
      </div>

      {order.type === "DINE_IN" && (
        <p className="mb-2 inline-block rounded-lg bg-red-700 px-3 py-1 text-lg font-bold text-white">
          Table {order.tableLabel}
        </p>
      )}

      <p className="text-sm text-gray-500">
        {order.customerName} · {order.phone} · {time}
      </p>

      <p className="mt-1 text-sm font-semibold">
        {where}
        {" · "}
        {order.paymentStatus === "PAID" ? "Paid" : "Not paid"}
      </p>

      <ul className="my-4 space-y-1">
        {order.items.map((item, index) => (
          <li key={`${item.menuItemId}-${index}`}>
            {item.quantity} × {item.name}
          </li>
        ))}
      </ul>

      <p className="mb-4 font-bold text-red-700">{formatKSh(order.total)}</p>

      <div className="flex gap-2">
        {step && (
          <button
            type="button"
            onClick={() => onChange(order.number, step.next)}
            className="flex-1 rounded-lg bg-red-700 px-3 py-2 font-semibold text-white hover:bg-red-800"
          >
            {step.label}
          </button>
        )}

        {cancellable.includes(order.status) && (
          <button
            type="button"
            onClick={() => onChange(order.number, "CANCELLED")}
            className="rounded-lg border border-gray-300 px-3 py-2 text-gray-700 hover:bg-gray-100"
          >
            Cancel
          </button>
        )}
      </div>
    </div>
  );
}