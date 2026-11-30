"use client";

import { useState } from "react";
import { unitOptions } from "./format";
import type { Unit } from "./types";

interface AmountInputProps {
  unit: Unit;
  onValue: (base: number | null) => void;
  placeholder?: string;
  initial?: number;
  disabled?: boolean;
}

export function AmountInput({ unit, onValue, placeholder = "Amount", initial, disabled }: AmountInputProps) {
  const options = unitOptions(unit);
  const [text, setText] = useState(initial === undefined ? "" : String(initial));
  const [factor, setFactor] = useState(1);

  function emit(nextText: string, nextFactor: number) {
    const value = Number(nextText);
    const valid = nextText.trim() !== "" && Number.isFinite(value) && value >= 0;

    onValue(valid ? Math.round(value * nextFactor) : null);
  }

  return (
    <div className="flex gap-2">
      <input
        type="number"
        min={0}
        step="any"
        value={text}
        disabled={disabled}
        placeholder={placeholder}
        onChange={(e) => {
          setText(e.target.value);
          emit(e.target.value, factor);
        }}
        className="w-28 rounded-lg border border-gray-300 px-3 py-2"
      />
      <select
        value={factor}
        disabled={disabled || options.length === 1}
        onChange={(e) => {
          const next = Number(e.target.value);
          setFactor(next);
          emit(text, next);
        }}
        className="rounded-lg border border-gray-300 px-2 py-2"
      >
        {options.map((option) => (
          <option key={option.label} value={option.factor}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}