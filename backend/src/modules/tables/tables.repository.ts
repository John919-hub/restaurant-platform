import { randomBytes } from "node:crypto";
import { prisma } from "../../config/database";
import type { OrderStatusInfo, TableInfo } from "./tables.types";

// 24 random characters from Node's cryptographic generator.
export const newToken = () => randomBytes(18).toString("base64url");

interface TableRow {
  id: number;
  label: string;
  seats: number;
  qrToken: string | null;
}

function toInfo(row: TableRow & { qrToken: string }): TableInfo {
  return { id: row.id, label: row.label, seats: row.seats, qrToken: row.qrToken };
}

// Tables created before QR ordering get their token here.
export async function fillMissingTokens(): Promise<void> {
  const missing = await prisma.diningTable.findMany({ where: { qrToken: null }, select: { id: true } });

  for (const { id } of missing) {
    await prisma.diningTable.update({ where: { id }, data: { qrToken: newToken() } });
  }
}

export async function findAllTables(): Promise<TableInfo[]> {
  const rows = await prisma.diningTable.findMany();

  return rows
    .filter((row): row is TableRow & { qrToken: string } => row.qrToken !== null)
    .map(toInfo)
    .sort((a, b) => a.label.localeCompare(b.label, undefined, { numeric: true }));
}

export async function createTable(label: string, seats: number): Promise<TableInfo> {
  const row = await prisma.diningTable.create({ data: { label, seats, qrToken: newToken() } });

  return toInfo({ ...row, qrToken: row.qrToken ?? "" });
}

export async function rotateToken(id: number): Promise<TableInfo | null> {
  const existing = await prisma.diningTable.findUnique({ where: { id } });

  if (!existing) return null;

  const row = await prisma.diningTable.update({ where: { id }, data: { qrToken: newToken() } });

  return toInfo({ ...row, qrToken: row.qrToken ?? "" });
}

export const findTableByToken = (token: string) =>
  prisma.diningTable.findUnique({ where: { qrToken: token } });

export const countPendingOrders = (tableId: number) =>
  prisma.order.count({ where: { tableId, status: "PENDING" } });

// Only returns the order if it belongs to this table.
export const findOrderStatus = (tableId: number, orderNumber: number): Promise<OrderStatusInfo | null> =>
  prisma.order.findFirst({
    where: { id: orderNumber, tableId },
    select: { status: true, paymentStatus: true },
  });