"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { KitchenOrder, OrderStatus } from "./types";

export function useKitchenOrders() {
  const router = useRouter();
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/orders");

      if (response.status === 401 || response.status === 403) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load orders");
      }

      setOrders(await response.json());
      setError("");
    } catch {
      setError("Unable to load orders.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 5000);
    return () => clearInterval(timer);
  }, [load]);

  async function updateStatus(number: number, status: OrderStatus) {
    try {
      const response = await fetch(`/api/orders/${number}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });

      if (response.status === 401 || response.status === 403) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.error ?? `Could not update the order (error ${response.status}).`);
        return;
      }

      setError("");
      await load();
    } catch {
      setError("Unable to reach the restaurant. Please try again.");
    }
  }

  return { orders, loading, error, updateStatus };
}