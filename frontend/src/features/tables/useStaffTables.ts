"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import * as api from "./api";

export function useStaffTables() {
  const router = useRouter();
  const [tables, setTables] = useState<api.TableInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const handle = useCallback(
    (err: unknown) => {
      if (err instanceof api.AuthError) {
        router.push("/login");
        return;
      }

      setError(err instanceof Error ? err.message : "Something went wrong.");
    },
    [router],
  );

  const load = useCallback(async () => {
    try {
      setTables(await api.listTables());
      setError("");
    } catch (err) {
      handle(err);
    } finally {
      setLoading(false);
    }
  }, [handle]);

  useEffect(() => {
    load();
  }, [load]);

  async function run(action: () => Promise<unknown>): Promise<boolean> {
    setBusy(true);
    setError("");

    try {
      await action();
      await load();
      return true;
    } catch (err) {
      handle(err);
      return false;
    } finally {
      setBusy(false);
    }
  }

  return {
    tables,
    loading,
    busy,
    error,
    create: (label: string, seats: number) => run(() => api.createTable(label, seats)),
    newCode: (id: number) => run(() => api.newQrCode(id)),
  };
}