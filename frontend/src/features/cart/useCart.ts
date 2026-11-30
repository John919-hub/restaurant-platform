"use client";

import { useMemo, useState } from "react";
import type { MenuItem } from "../menu/types";
import type { CartLine } from "./types";

export function useCart() {
  const [lines, setLines] = useState<CartLine[]>([]);

  function add(item: MenuItem) {
    setLines((current) => {
      const existing = current.find((line) => line.item.id === item.id);

      if (existing) {
        return current.map((line) =>
          line.item.id === item.id
            ? { ...line, quantity: line.quantity + 1 }
            : line,
        );
      }

      return [...current, { item, quantity: 1 }];
    });
  }

  function increase(id: string) {
    setLines((current) =>
      current.map((line) =>
        line.item.id === id ? { ...line, quantity: line.quantity + 1 } : line,
      ),
    );
  }

  function decrease(id: string) {
    setLines((current) =>
      current
        .map((line) =>
          line.item.id === id ? { ...line, quantity: line.quantity - 1 } : line,
        )
        .filter((line) => line.quantity > 0),
    );
  }

  function remove(id: string) {
    setLines((current) => current.filter((line) => line.item.id !== id));
  }

  function clear() {
    setLines([]);
  }

  const total = useMemo(
    () => lines.reduce((sum, line) => sum + line.item.price * line.quantity, 0),
    [lines],
  );

  return { lines, total, add, increase, decrease, remove, clear };
}