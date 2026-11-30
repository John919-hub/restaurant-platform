"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export interface StaffReservation {
  id: number;
  tableLabel: string;
  name: string;
  email: string | null;
  phone: string;
  partySize: number;
  startsAt: string;
  endsAt: string;
  status: string;
}

export function useStaffReservations() {
  const router = useRouter();
  const [items, setItems] = useState<StaffReservation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const response = await fetch("/api/reservations", { cache: "no-store" });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (response.status === 403) {
        setError("Your role cannot view reservations.");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load reservations");
      }

      setItems(await response.json());
      setError("");
    } catch {
      setError("Unable to load reservations.");
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    load();
    const timer = setInterval(load, 15_000);

    return () => clearInterval(timer);
  }, [load]);

  async function act(id: number, action: "confirm" | "cancel") {
    setBusyId(id);

    try {
      const response = await fetch(`/api/reservations/${id}/${action}`, { method: "PATCH" });

      if (response.status === 401) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        setError(data?.error ?? `Could not update the reservation (error ${response.status}).`);
        return;
      }

      setError("");
      await load();
    } catch {
      setError("Unable to reach the restaurant. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  return {
    items,
    loading,
    error,
    busyId,
    confirm: (id: number) => act(id, "confirm"),
    cancel: (id: number) => act(id, "cancel"),
    reload: load,
  };
}