import { AppError } from "../../utils/AppError";
import { getBlockedMenuItemIds } from "../inventory/inventory.service";
import {
  findAllMenuItems,
  findMenuItemById,
  setMenuItemAvailability,
} from "./menus.repository";

export async function listMenu() {
  const [items, blocked] = await Promise.all([findAllMenuItems(), getBlockedMenuItemIds()]);

  return items.map((item) => {
    const outOfStock = blocked.has(Number(item.id));

    return { ...item, available: item.available && !outOfStock, outOfStock };
  });
}

export const getMenuItem = (id: string) => findMenuItemById(id);

export async function changeAvailability(id: string, available: boolean) {
  const item = await setMenuItemAvailability(id, available);

  if (!item) {
    throw new AppError(404, "Meal not found.");
  }

  return item;
}