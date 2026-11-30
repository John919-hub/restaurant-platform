"use client";

import { useEffect, useState } from "react";

export function Footer() {
  const [year, setYear] = useState("");

  useEffect(() => {
    setYear(String(new Date().getFullYear()));
  }, []);

  return (
    <footer className="bg-gray-900 p-6 text-center text-white">
      <p>Restaurant Platform © {year}</p>
      <p className="mt-1 text-sm text-gray-400">
        Fresh food. Great taste. Great experience. Welcome.
      </p>
    </footer>
  );
}