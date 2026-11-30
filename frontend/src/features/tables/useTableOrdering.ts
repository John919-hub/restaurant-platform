"use client";

import { useEffect, useState } from "react";
import type { CartLine } from "../cart/types";
import { getPublicTable, placeTableOrder, type PlacedTableOrder } from "./api";

export function useTableOrdering(token: string, lines: CartLine[], onPlaced: () => void) {
  const [tableLabel, setTableLabel] = useState("");
  const [tableError, setTableError] = useState("");
  const [loadingTable, setLoadingTable] = useState(true);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [placed, setPlaced] = useState<PlacedTableOrder[]>([]);

  useEffect(() => {
    let active = true;

    getPublicTable(token)
      .then((table) => {
        if (active) setTableLabel(table.label);
      })
      .catch((err) => {
        if (active) setTableError(err instanceof Error ? err.message : "This QR code is not valid.");
      })
      .finally(() => {
        if (active) setLoadingTable(false);
      });

    return () => {
      active = false;
    };
  }, [token]);

  // A signed-in customer does not need to type their details.
  useEffect(() => {
    fetch("/api/customer/me", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((me) => {
        if (!me) return;

        setName((current) => current || me.name);
        if (me.phone) setPhone((current) => current || `0${String(me.phone).slice(3)}`);
      })
      .catch(() => undefined);
  }, []);

  async function placeOrder() {
    setError("");
    setPlacing(true);

    try {
      const order = await placeTableOrder({
        token,
        name,
        phone,
        items: lines.map((line) => ({ menuItemId: line.item.id, quantity: line.quantity })),
      });

      setPlaced((current) => [order, ...current]);
      onPlaced();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send your order.");
    } finally {
      setPlacing(false);
    }
  }

  return {
    tableLabel,
    tableError,
    loadingTable,
    name,
    setName,
    phone,
    setPhone,
    placing,
    error,
    placed,
    placeOrder,
  };
}