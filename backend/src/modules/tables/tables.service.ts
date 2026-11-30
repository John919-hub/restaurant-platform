import { AppError } from "../../utils/AppError";
import type { CreateTableInput } from "./tables.schema";
import * as repo from "./tables.repository";
import type { TableForOrder } from "./tables.types";

const TOKEN_FORMAT = /^[A-Za-z0-9_-]{20,40}$/;
const INVALID = "This table code is not valid. Please ask a member of staff.";
const MAX_PENDING_ORDERS = 6;

const isUniqueError = (err: unknown) =>
  typeof err === "object" && err !== null && (err as { code?: string }).code === "P2002";

async function lookup(token: string) {
  if (!TOKEN_FORMAT.test(token)) {
    throw new AppError(404, INVALID);
  }

  const table = await repo.findTableByToken(token);

  if (!table) {
    throw new AppError(404, INVALID);
  }

  return table;
}

export async function listTables() {
  await repo.fillMissingTokens();
  return repo.findAllTables();
}

export async function addTable(input: CreateTableInput) {
  try {
    return await repo.createTable(input.label, input.seats);
  } catch (err) {
    if (isUniqueError(err)) {
      throw new AppError(409, "A table with that name already exists.");
    }

    throw err;
  }
}

// A new code replaces the old one, so the old printed QR code stops working.
export async function newQrCode(id: number) {
  const table = await repo.rotateToken(id);

  if (!table) {
    throw new AppError(404, "Table not found.");
  }

  return table;
}

export async function getPublicTable(token: string) {
  const table = await lookup(token);

  return { label: table.label };
}

// Used by the orders module when a customer orders from a table.
export async function getTableForOrder(token: string): Promise<TableForOrder> {
  const table = await lookup(token);

  if ((await repo.countPendingOrders(table.id)) >= MAX_PENDING_ORDERS) {
    throw new AppError(
      429,
      "Too many orders are waiting at this table. Please ask a member of staff.",
    );
  }

  return { id: table.id, label: table.label };
}

export async function getPublicOrderStatus(token: string, orderNumber: number) {
  const table = await lookup(token);
  const status = await repo.findOrderStatus(table.id, orderNumber);

  if (!status) {
    throw new AppError(404, "Order not found.");
  }

  return status;
}