"use client";

import Link from "next/link";
import { useReservationForm } from "./useReservationForm";
import { WhatsAppLink } from "@/components/WhatsAppLink";

export function ReservationForm() {
  const form = useReservationForm();

  if (form.booked) {
    return (
      <div className="rounded-xl bg-white p-8 text-center shadow-md">
        <h2 className="mb-2 text-2xl font-bold text-orange-600">Request received</h2>
        <p>
          Table {form.booked.tableLabel} for {form.booked.partySize} on{" "}
          {new Date(form.booked.startsAt).toLocaleString("en-KE", {
            timeZone: "Africa/Nairobi",
            dateStyle: "medium",
            timeStyle: "short",
          })}{" "}
          is being held for you.
        </p>
        <p className="mt-2 font-semibold">Reservation number: {form.booked.id}</p>

        <p className="mt-2 text-sm text-gray-600">
          Your reservation is not confirmed yet. We will confirm it shortly
          {form.confirmationEmail
            ? ` by email to ${form.confirmationEmail}.`
            : ", so please keep your phone nearby."}
        </p>

        <p className="mt-2 text-sm">
          Changed your mind?{" "}
          <Link
            href={`/reservations/cancel?number=${form.booked.id}`}
            className="font-semibold text-red-700 underline"
          >
            Cancel this request
          </Link>
        </p>

        <p className="mt-2 text-sm">
          <WhatsAppLink 
            message={`Hello, I have a question about my reservation #${form.booked.id}.`}
            label="Message us on WhatsAppp"
            className="text-green-700 underline"
          />
        </p>

        <button
          type="button"
          onClick={form.reset}
          className="mt-5 rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-100"
        >
          Book another table
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl bg-white p-8 shadow-md">
      <h2 className="text-2xl font-bold">Reserve a table</h2>

      <input
        value={form.name}
        onChange={(e) => form.setName(e.target.value)}
        placeholder="Your name"
        className="w-full rounded-lg border border-gray-300 px-3 py-2"
      />
      <input
        type="email"
        value={form.email}
        onChange={(e) => form.setEmail(e.target.value)}
        placeholder="Email for confirmation (optional)"
        className="w-full rounded-lg border border-gray-300 px-3 py-2"
      />
      <input
        type="tel"
        value={form.phone}
        onChange={(e) => form.setPhone(e.target.value)}
        placeholder="Phone, e.g. 0712345678"
        className="w-full rounded-lg border border-gray-300 px-3 py-2"
      />
      <input
        type="number"
        min={1}
        max={20}
        value={form.partySize}
        onChange={(e) => form.setPartySize(e.target.value)}
        placeholder="Number of guests"
        className="w-full rounded-lg border border-gray-300 px-3 py-2"
      />
      <input
        type="datetime-local"
        value={form.startsAt}
        onChange={(e) => form.setStartsAt(e.target.value)}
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
        {form.submitting ? "Sending request..." : "Request table"}
      </button>
    </div>
  );
}