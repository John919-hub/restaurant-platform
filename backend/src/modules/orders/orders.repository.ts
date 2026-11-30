import { prisma } from "../../config/database";
import type {
  Order,
  OrderLine,
  OrderStatus,
  OrderType,
  PaymentStatus,
} from "./orders.types";

interface OrderRow {
  id: number;
  customerName: string;
  customerEmail: string | null;
  phone: string;
  total: number;
  type: string;
  deliveryFee: number;
  deliveryAddress: string | null;
  promisedAt: Date | null;
  status: string;
  paymentStatus: string;
  createdAt: Date;
  table: { label: string } | null;
  orderItems: {
    menuItemId: number;
    name: string;
    unitPrice: number;
    quantity: number;
  }[];
}

function toOrder(row: OrderRow): Order {
  return {
    number: row.id,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
    phone: row.phone,
    total: row.total,
    type: row.type as OrderType,
    tableLabel: row.table?.label ?? null,
    deliveryFee: row.deliveryFee,
    deliveryAddress: row.deliveryAddress,
    promisedAt: row.promisedAt ? row.promisedAt.toISOString() : null,
    status: row.status as OrderStatus,
    paymentStatus: row.paymentStatus as PaymentStatus,
    createdAt: row.createdAt.toISOString(),
    items: row.orderItems.map((item) => ({
      menuItemId: String(item.menuItemId),
      name: item.name,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
    })),
  };
}

export interface NewOrder {
  customerName: string;
  customerEmail: string | null;
  phone: string;
  total: number;
  type: OrderType;
  tableId: number | null;
  deliveryFee: number;
  deliveryAddress: string | null;
  promisedAt: Date | null;
  items: OrderLine[];
}

const withDetails = { orderItems: true, table: true } as const;

export async function createOrder(data: NewOrder): Promise<Order> {
  const row = await prisma.order.create({
    data: {
      customerName: data.customerName,
      customerEmail: data.customerEmail,
      phone: data.phone,
      total: data.total,
      type: data.type,
      tableId: data.tableId,
      deliveryFee: data.deliveryFee,
      deliveryAddress: data.deliveryAddress,
      promisedAt: data.promisedAt,
      status: "PENDING",
      orderItems: {
        create: data.items.map((item) => ({
          menuItemId: Number(item.menuItemId),
          name: item.name,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
        })),
      },
    },
    include: withDetails,
  });

  return toOrder(row);
}

export async function findAllOrders(): Promise<Order[]> {
  const rows = await prisma.order.findMany({
    include: withDetails,
    orderBy: { createdAt: "desc" },
  });

  return rows.map(toOrder);
}

export async function findOrderByNumber(number: number): Promise<Order | null> {
  const row = await prisma.order.findUnique({
    where: { id: number },
    include: withDetails,
  });

  return row ? toOrder(row) : null;
}

export async function updateOrderStatus(number: number, status: OrderStatus): Promise<Order> {
  const row = await prisma.order.update({
    where: { id: number },
    data: { status },
    include: withDetails,
  });

  return toOrder(row);
}