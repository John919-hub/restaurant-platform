"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import type { MenuItem } from "../menu/types";

export function useMenuAvailability() {
  const router = useRouter();
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/menu", { cache: "no-store" });

      if (!response.ok) {
        throw new Error("Failed to load the menu");
      }

      setItems(await response.json());
      setError("");
    } catch {
      setError("Unable to load the menu.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function setAvailable(id: string, available: boolean) {
    setBusyId(id);

    try {
      const response = await fetch(`/api/menu/${id}/availability`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ available }),
      });

      if (response.status === 401 || response.status === 403) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.error ?? `Could not update the meal (error ${response.status}).`);
        return;
      }

      const updated: MenuItem = await response.json();
      setItems((current) => current.map((item) => (item.id === updated.id ? updated : item)));
      setError("");
    } catch {
      setError("Unable to reach the restaurant. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  return { items, loading, error, busyId, setAvailable };
}