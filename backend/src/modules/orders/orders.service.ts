import { AppError } from "../../utils/AppError";
import { calculateDeliveryFee, calculatePromisedAt } from "../delivery/delivery.service";
import {
  giveBackStock,
  recordOrderUsage,
  reserveStock,
  restoreStockForOrder,
} from "../inventory/inventory.service";
import { getMenuItem } from "../menus/menus.service";
import {
  notifyOrderReceived,
  notifyOutForDelivery,
} from "../notifications/notifications.service";
import { getTableForOrder } from "../tables/tables.service";
import type { CreateOrderInput } from "./orders.schema";
import {
  createOrder,
  findAllOrders,
  findOrderByNumber,
  updateOrderStatus,
} from "./orders.repository";
import type { Order, OrderLine, OrderStatus } from "./orders.types";

export async function placeOrder(input: CreateOrderInput) {
  // A dine-in order must come from a real table's QR code.
  const table = input.type === "DINE_IN" ? await getTableForOrder(input.tableToken ?? "") : null;

  const items: OrderLine[] = [];

  for (const entry of input.items) {
    const menuItem = await getMenuItem(entry.menuItemId);

    if (!menuItem) {
      throw new AppError(400, "One of the meals no longer exists.");
    }

    if (!menuItem.available) {
      throw new AppError(400, `${menuItem.name} is currently unavailable.`);
    }

    items.push({
      menuItemId: menuItem.id,
      name: menuItem.name,
      unitPrice: menuItem.price,
      quantity: entry.quantity,
    });
  }

  const subtotal = items.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const isDelivery = input.type === "DELIVERY";
  const deliveryFee = isDelivery ? calculateDeliveryFee() : 0;
  const customerName = input.customerName?.trim() || (table ? `Table ${table.label}` : "");

  // Take the ingredients first. This refuses the order if anything is short.
  // Meals without a recipe are not tracked.
  const needs = await reserveStock(
    items.map((line) => ({ menuItemId: Number(line.menuItemId), quantity: line.quantity })),
  );

  let order: Order;

  try {
    // The server works out every price and the delivery time, so the browser cannot change them.
    order = await createOrder({
      customerName,
      customerEmail: input.customerEmail ?? null,
      phone: input.phone,
      items,
      total: subtotal + deliveryFee,
      type: input.type,
      tableId: table?.id ?? null,
      deliveryFee,
      deliveryAddress: isDelivery ? (input.deliveryAddress ?? null) : null,
      promisedAt: isDelivery ? calculatePromisedAt() : null,
    });
  } catch (err) {
    // The order was not saved, so the ingredients go back.
    await giveBackStock(needs).catch((e) => console.error("Could not give the stock back:", e));
    throw err;
  }

  try {
    await recordOrderUsage(order.number, needs);
  } catch (err) {
    console.error("Could not record the stock usage:", err);
  }

  // Sent in the background. A mail problem never fails the order.
  notifyOrderReceived(order);

  return order;
}

export const listOrders = () => findAllOrders();

const allowedMoves: Record<OrderStatus, OrderStatus[]> = {
  PENDING: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PREPARING", "CANCELLED"],
  PREPARING: ["READY", "CANCELLED"],
  READY: ["OUT_FOR_DELIVERY", "COMPLETED"],
  OUT_FOR_DELIVERY: ["COMPLETED"],
  COMPLETED: [],
  CANCELLED: [],
};

export async function changeOrderStatus(number: number, next: OrderStatus) {
  const order = await findOrderByNumber(number);

  if (!order) {
    throw new AppError(404, "Order not found.");
  }

  if (!allowedMoves[order.status].includes(next)) {
    throw new AppError(400, `An order that is ${order.status} cannot be changed to ${next}.`);
  }

  if (next === "OUT_FOR_DELIVERY" && order.type !== "DELIVERY") {
    throw new AppError(400, "Only delivery orders can be sent out for delivery.");
  }

  const updated = await updateOrderStatus(number, next);

  // Ingredients go back to stock only if the kitchen had not started the order yet.
  if (next === "CANCELLED" && (order.status === "PENDING" || order.status === "CONFIRMED")) {
    try {
      await restoreStockForOrder(number);
    } catch (err) {
      console.error("Could not restore the stock of a cancelled order:", err);
    }
  }

  if (next === "OUT_FOR_DELIVERY") {
    notifyOutForDelivery(updated);
  }

  return updated;
}
