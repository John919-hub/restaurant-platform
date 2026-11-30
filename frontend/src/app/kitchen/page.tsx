"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LowStockBanner } from "@/features/inventory/LowStockBanner";
import { MenuAvailability } from "@/features/kitchen/MenuAvailability";
import { OrderTicket } from "@/features/kitchen/OrderTicket";
import { ReservationList } from "@/features/kitchen/ReservationList";
import { useKitchenOrders } from "@/features/kitchen/useKitchenOrders";

export default function KitchenPage() {
  const router = useRouter();
  const { orders, loading, error, updateStatus } = useKitchenOrders();

  const active = orders
    .filter((o) => o.status !== "COMPLETED" && o.status !== "CANCELLED")
    .reverse();

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
  }

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900">
      <header className="flex items-center justify-between bg-red-700 px-6 py-5 text-white">
        <h1 className="text-2xl font-bold">Kitchen</h1>
        <div className="flex gap-3">
          <Link href="/inventory" className="rounded-lg border border-white/50 px-3 py-1 text-sm hover:bg-red-800">
            Inventory
          </Link>
          <Link href="/tables" className="rounded-lg border border-white/50 px-3 py-1 text-sm hover:bg-red-800">
            Tables &amp; QR
          </Link>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-white/50 px-3 py-1 text-sm hover:bg-red-800"
          >
            Log out
          </button>
        </div>
      </header>

      <LowStockBanner />

      <section className="mx-auto max-w-6xl px-6 py-8">
        {loading && <p>Loading orders...</p>}
        {error && <p className="mb-4 rounded-lg bg-red-100 p-3 text-red-700">{error}</p>}
        {!loading && active.length === 0 && <p className="text-gray-500">No active orders.</p>}

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {active.map((order) => (
            <OrderTicket key={order.number} order={order} onChange={updateStatus} />
          ))}
        </div>
      </section>

      <MenuAvailability />
      <ReservationList />
    </main>
  );
}