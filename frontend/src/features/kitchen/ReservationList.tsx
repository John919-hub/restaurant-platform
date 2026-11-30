"use client";

import { useStaffReservations } from "./useStaffReservations";

const when = (iso: string) =>
  new Date(iso).toLocaleString("en-KE", {
    timeZone: "Africa/Nairobi",
    dateStyle: "medium",
    timeStyle: "short",
  });

const badge: Record<string, string> = {
  PENDING: "bg-orange-100 text-orange-700",
  CONFIRMED: "bg-green-100 text-green-700",
  CANCELLED: "bg-red-100 text-red-700",
};

export function ReservationList() {
  const { items, loading, error, busyId, confirm, cancel, reload } = useStaffReservations();

  // Requests waiting for approval come first, then everything else by time.
  const sorted = [...items].sort(
    (a, b) =>
      Number(b.status === "PENDING") - Number(a.status === "PENDING") ||
      new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime(),
  );

  const pendingCount = items.filter((r) => r.status === "PENDING").length;

  function handleDecline(id: number) {
    if (window.confirm("Decline this request? The customer will be emailed if they gave an email.")) {
      cancel(id);
    }
  }

  function handleCancel(id: number) {
    if (window.confirm("Cancel this reservation? The customer will be emailed if they gave an email.")) {
      cancel(id);
    }
  }

  return (
    <section className="mx-auto max-w-6xl px-6 pb-10">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-2xl font-bold">
          Reservations
          {pendingCount > 0 && (
            <span className="ml-3 rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-700">
              {pendingCount} awaiting confirmation
            </span>
          )}
        </h2>
        <button
          type="button"
          onClick={reload}
          className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100"
        >
          Refresh
        </button>
      </div>

      {loading && <p>Loading reservations...</p>}
      {error && <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">{error}</p>}
      {!loading && !error && items.length === 0 && (
        <p className="text-gray-500">No upcoming reservations.</p>
      )}

      <div className="space-y-3">
        {sorted.map((r) => (
          <div
            key={r.id}
            className={`flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-4 shadow-md ${
              r.status === "CANCELLED" ? "opacity-60" : ""
            }`}
          >
            <div>
              <p className="font-semibold">
                #{r.id} · Table {r.tableLabel} · {r.partySize} guest{r.partySize === 1 ? "" : "s"}
              </p>
              <p className="text-sm text-gray-600">{when(r.startsAt)}</p>
              <p className="text-sm text-gray-500">
                {r.name} · {r.phone}
                {r.email ? ` · ${r.email}` : ""}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-3 py-1 text-sm font-semibold ${
                  badge[r.status] ?? "bg-gray-100 text-gray-700"
                }`}
              >
                {r.status}
              </span>

              {r.status === "PENDING" && (
                <>
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => confirm(r.id)}
                    className="rounded-lg bg-green-700 px-3 py-2 text-sm font-semibold text-white hover:bg-green-800 disabled:opacity-50"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    disabled={busyId === r.id}
                    onClick={() => handleDecline(r.id)}
                    className="rounded-lg border border-red-600 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    Decline
                  </button>
                </>
              )}

              {r.status === "CONFIRMED" && (
                <button
                  type="button"
                  disabled={busyId === r.id}
                  onClick={() => handleCancel(r.id)}
                  className="rounded-lg border border-red-600 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}