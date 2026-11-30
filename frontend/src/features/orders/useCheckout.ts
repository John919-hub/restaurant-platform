"use client";

import { useEffect, useState } from "react";
import type { CartLine } from "../cart/types";
import { submitOrder, type PlacedOrder } from "./api";

export function useCheckout(lines: CartLine[], onSuccess: () => void) {
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [orderType, setOrderType] = useState<"PICKUP" | "DELIVERY">("PICKUP");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [placedOrder, setPlacedOrder] = useState<PlacedOrder | null>(null);

    // A signed-in customer does not need to type their details again.
  useEffect(() => {
    fetch("/api/customer/me", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((me) => {
        if (!me) return;

        setCustomerName((current) => current || me.name);
        if (me.email) setCustomerEmail((current) => current || me.email);
        if (me.phone) setPhone((current) => current || `0${String(me.phone).slice(3)}`);
      })
      .catch(() => undefined);
  }, []);

  async function placeOrder() {
    setError("");
    setPlacing(true);

    try {
      const order = await submitOrder({
        customerName,
        customerEmail: customerEmail.trim() || undefined,
        phone,
        type: orderType,
        deliveryAddress: orderType === "DELIVERY" ? deliveryAddress : undefined,
        items: lines.map((line) => ({
          menuItemId: line.item.id,
          quantity: line.quantity,
        })),
      });

      setPlacedOrder(order);
      onSuccess();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not place your order.");
    } finally {
      setPlacing(false);
    }
  }

  function dismissConfirmation() {
    setPlacedOrder(null);
  }

  return {
    customerName,
    setCustomerName,
    customerEmail,
    setCustomerEmail,
    phone,
    setPhone,
    orderType,
    setOrderType,
    deliveryAddress,
    setDeliveryAddress,
    placing,
    error,
    placedOrder,
    placeOrder,
    dismissConfirmation,
  };
}