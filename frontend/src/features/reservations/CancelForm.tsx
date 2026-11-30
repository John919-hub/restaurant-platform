"use client";

import Link from "next/link";
import { useCancelReservation } from "./useCancelReservation";

export function CancelForm() {
  const form = useCancelReservation();

  if (form.done) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow-md">
        <h1 className="mb-2 text-2xl font-bold text-green-700">Reservation cancelled</h1>
        <p className="text-gray-600">
          If you gave us an email address, a confirmation is on its way.
        </p>
        <Link
          href="/reservations"
          className="mt-5 inline-block rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-100"
        >
          Book another table
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl bg-white p-8 shadow-md">
      <h1 className="text-2xl font-bold">Cancel a reservation</h1>

      <input
        value={form.number}
        onChange={(e) => form.setNumber(e.target.value)}
        placeholder="Reservation number"
        inputMode="numeric"
        className="w-full rounded-lg border border-gray-300 px-3 py-2"
      />
      <input
        type="tel"
        value={form.phone}
        onChange={(e) => form.setPhone(e.target.value)}
        placeholder="Phone number used to book"
        className="w-full rounded-lg border border-gray-300 px-3 py-2"
      />

      {form.error && (
        <p className="rounded-lg bg-red-100 p-3 text-sm text-red-700">{form.error}</p>
      )}

      <button
        type="button"
        onClick={form.submit}
        disabled={form.submitting}
        className="w-full rounded-lg bg-red-700 px-4 py-3 font-semibold text-white hover:bg-red-800 disabled:bg-gray-300"
      >
        {form.submitting ? "Cancelling..." : "Cancel reservation"}
      </button>
    </div>
  );
}