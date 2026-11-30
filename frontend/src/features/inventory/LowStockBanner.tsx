"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { Ingredient } from "./types";

export function LowStockBanner() {
  const [flagged, setFlagged] = useState<Ingredient[]>([]);

  useEffect(() => {
    async function load() {
      try {
        const response = await fetch("/api/inventory/ingredients", { cache: "no-store" });

        if (!response.ok) return;

        const items: Ingredient[] = await response.json();
        setFlagged(items.filter((item) => item.level !== "OK"));
      } catch {
        // A failed check is ignored. The banner is only a reminder.
      }
    }

    load();
    const timer = setInterval(load, 60_000);

    return () => clearInterval(timer);
  }, []);

  if (flagged.length === 0) return null;

  const out = flagged.filter((i) => i.level === "OUT");
  const low = flagged.filter((i) => i.level === "LOW");

  return (
    <div className="mx-auto mt-6 max-w-6xl px-6">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-orange-300 bg-orange-50 p-4 text-orange-900">
        <p>
          <strong>Stock alert:</strong>
          {out.length > 0 && ` out of stock: ${out.map((i) => i.name).join(", ")}.`}
          {low.length > 0 && ` Running low: ${low.map((i) => i.name).join(", ")}.`}
        </p>
        <Link href="/inventory" className="font-semibold underline">
          Open inventory
        </Link>
      </div>
    </div>
  );
}