"use client";

import { useSupportForm } from "./useSupportForm";
import { WhatsAppLink } from "@/components/WhatsAppLink";

export function SupportForm() {
  const form = useSupportForm();

  return (
    <div className="space-y-4 rounded-xl bg-white p-8 shadow-md">
      <h1 className="text-2xl font-bold">Delivery support</h1>

      {form.contact && (form.contact.phone || form.contact.email) && (
        <>
          <div className="rounded-lg bg-gray-100 p-4 text-sm">
            <p className="mb-1 font-semibold">Need help right away?</p>
            {form.contact.phone && (
              <p>
                Call us:{" "}
                <a href={`tel:${form.contact.phone}`} className="font-semibold text-red-700 underline">
                  {form.contact.phone}
                </a>
              </p>
            )}
            {form.contact.email && (
              <p>
                Email us:{" "}
                <a href={`mailto:${form.contact.email}`} className="font-semibold text-red-700 underline">
                  {form.contact.email}
                </a>
              </p>
            )}
          </div>

          <p>
            <WhatsAppLink
              message={
                form.orderNumber
                  ? `Hello, my delivery for order #${form.orderNumber} has not arrived.`
                  : "Hello, I need help with my delivery."
              }
              label="Chat with us on WhatsApp"
              className="text-green-700 underline"
            />
          </p>
        </>
      )}

      {form.sent ? (
        <p className="rounded-lg bg-green-100 p-4 text-green-800">
          Your message has been sent. Our team will contact you shortly.
        </p>
      ) : (
        <>
          <p className="text-sm text-gray-600">
            If your delivery has not arrived by the agreed time, tell us here.
          </p>

          <input
            value={form.orderNumber}
            onChange={(e) => form.setOrderNumber(e.target.value)}
            placeholder="Order number"
            inputMode="numeric"
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => form.setPhone(e.target.value)}
            placeholder="Phone number used for the order"
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />
          <textarea
            value={form.message}
            onChange={(e) => form.setMessage(e.target.value)}
            placeholder="Message (optional)"
            rows={3}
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
            {form.submitting ? "Sending..." : "Report late delivery"}
          </button>
        </>
      )}
    </div>
  );
}