import { prisma } from "../../config/database";
import type { MenuItem } from "./menus.types";

interface MenuRow {
  id: number;
  name: string;
  price: number;
  category: string;
  available: boolean;
}

// The API keeps string ids, so the frontend does not change.
function toMenuItem(row: MenuRow): MenuItem {
  return {
    id: String(row.id),
    name: row.name,
    price: row.price,
    category: row.category,
    available: row.available,
  };
}

export async function findAllMenuItems(): Promise<MenuItem[]> {
  const rows = await prisma.menuItem.findMany({ orderBy: { id: "asc" } });
  return rows.map(toMenuItem);
}

export async function findMenuItemById(id: string): Promise<MenuItem | null> {
  const numericId = Number(id);

  if (!Number.isInteger(numericId)) {
    return null;
  }

  const row = await prisma.menuItem.findUnique({ where: { id: numericId } });
  return row ? toMenuItem(row) : null;
}

export async function setMenuItemAvailability(
  id: string,
  available: boolean,
): Promise<MenuItem | null> {
  const numericId = Number(id);

  if (!Number.isInteger(numericId)) {
    return null;
  }

  const existing = await prisma.menuItem.findUnique({ where: { id: numericId } });

  if (!existing) {
    return null;
  }

  const row = await prisma.menuItem.update({
    where: { id: numericId },
    data: { available },
  });

  return toMenuItem(row);
}