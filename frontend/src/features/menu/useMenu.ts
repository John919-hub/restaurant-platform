"use client";

import { useEffect, useState } from "react";
import type { MenuItem } from "./types";

export function useMenu() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let firstLoad = true;

    async function fetchMenu() {
      try {
        const response = await fetch("/api/menu", { cache: "no-store" });

        if (!response.ok) {
          throw new Error("Failed to fetch restaurant menu");
        }

        setMenuItems(await response.json());
        setError("");
      } catch (err) {
        if (firstLoad) {
          setError("Unable to connect to the restaurant server.");
        }
        console.error(err);
      } finally {
        firstLoad = false;
        setLoading(false);
      }
    }

    fetchMenu();
    const timer = setInterval(fetchMenu, 30_000);

    return () => clearInterval(timer);
  }, []);

  return { menuItems, loading, error };
}