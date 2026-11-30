"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { QrCard } from "@/features/tables/QrCard";
import { useStaffTables } from "@/features/tables/useStaffTables";

export default function TablesPage() {
  const { tables, loading, busy, error, create, newCode } = useStaffTables();
  const [baseUrl, setBaseUrl] = useState("");
  const [label, setLabel] = useState("");
  const [seats, setSeats] = useState("4");

  useEffect(() => {
    const configured = process.env.NEXT_PUBLIC_SITE_URL || window.location.origin;
    setBaseUrl(configured.replace(/\/+$/, ""));
  }, []);

  const pointsToLocalhost = /localhost|127\.0\.0\.1/.test(baseUrl);

  async function addTable() {
    if (await create(label, Number(seats))) {
      setLabel("");
      setSeats("4");
    }
  }

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900">
      <header className="flex items-center justify-between bg-red-700 px-6 py-5 text-white print:hidden">
        <h1 className="text-2xl font-bold">Tables and QR codes</h1>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => window.print()}
            className="rounded-lg border border-white/50 px-3 py-1 text-sm hover:bg-red-800"
          >
            Print all
          </button>
          <Link href="/kitchen" className="rounded-lg border border-white/50 px-3 py-1 text-sm hover:bg-red-800">
            Kitchen
          </Link>
        </div>
      </header>

      <div className="mx-auto max-w-5xl space-y-6 px-6 py-8">
        {loading && <p>Loading tables...</p>}
        {error && <p className="rounded-lg bg-red-100 p-3 text-red-700 print:hidden">{error}</p>}

        {pointsToLocalhost && (
          <p className="rounded-xl border border-orange-300 bg-orange-50 p-4 text-orange-900 print:hidden">
            These QR codes point to <strong>{baseUrl}</strong>, which phones cannot open. Set
            NEXT_PUBLIC_SITE_URL to your real website address (or your computer&apos;s network address
            while testing), restart the website, and reload this page.
          </p>
        )}

        <div className="flex flex-wrap items-end gap-3 rounded-xl bg-white p-4 shadow-md print:hidden">
          <div>
            <label className="block text-sm font-semibold">New table name</label>
            <input
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              placeholder="e.g. T7"
              className="rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold">Seats</label>
            <input
              type="number"
              min={1}
              value={seats}
              onChange={(e) => setSeats(e.target.value)}
              className="w-24 rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>
          <button
            type="button"
            disabled={busy || label.trim().length < 1}
            onClick={addTable}
            className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800 disabled:opacity-50"
          >
            Add table
          </button>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 print:grid-cols-2">
          {tables.map((table) => (
            <QrCard key={table.id} table={table} baseUrl={baseUrl} busy={busy} onNewCode={newCode} />
          ))}
        </div>
      </div>
    </main>
  );
}