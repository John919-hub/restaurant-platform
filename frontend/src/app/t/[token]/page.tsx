"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { useCart } from "@/features/cart/useCart";
import { MenuCard } from "@/features/menu/menuCard";
import { useMenu } from "@/features/menu/useMenu";
import { OrderTracker } from "@/features/tables/OrderTracker";
import { TableCart } from "@/features/tables/TableCart";
import { useTableOrdering } from "@/features/tables/useTableOrdering";

function TableOrder() {
  const { token } = useParams<{ token: string }>();
  const { menuItems, loading, error } = useMenu();
  const cart = useCart();
  const ordering = useTableOrdering(token, cart.lines, cart.clear);

  if (ordering.loadingTable) {
    return <main className="p-8 text-center">Loading your table...</main>;
  }

  if (ordering.tableError) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-gray-100 px-6">
        <div className="max-w-md rounded-xl bg-white p-8 text-center shadow-md">
          <h1 className="mb-2 text-2xl font-bold">QR code not valid</h1>
          <p className="text-gray-600">{ordering.tableError}</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900">
      <header className="bg-red-700 px-6 py-8 text-center text-white">
        <p className="text-lg">You are ordering from</p>
        <h1 className="text-4xl font-bold">Table {ordering.tableLabel}</h1>
        <p className="mt-2">Choose your meals and send them straight to the kitchen.</p>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        {ordering.placed.length > 0 && (
          <div className="mb-8 space-y-3">
            <h2 className="text-2xl font-bold">Your orders</h2>
            {ordering.placed.map((order) => (
              <OrderTracker key={order.number} token={token} number={order.number} total={order.total} />
            ))}
          </div>
        )}

        <h2 className="mb-6 text-center text-3xl font-bold">Menu</h2>

        {loading && <p className="text-center text-lg">Loading the menu...</p>}
        {error && <p className="rounded-lg bg-red-100 p-4 text-center text-red-700">{error}</p>}

        {!loading && !error && (
          <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
            <div className="grid content-start gap-6 sm:grid-cols-2">
              {menuItems.map((item) => (
                <MenuCard key={item.id} item={item} onAdd={cart.add} />
              ))}
            </div>

            <TableCart
              lines={cart.lines}
              total={cart.total}
              onIncrease={cart.increase}
              onDecrease={cart.decrease}
              onRemove={cart.remove}
              ordering={ordering}
            />
          </div>
        )}
      </section>
    </main>
  );
}

export default function TableOrderPage() {
  return (
    <Suspense fallback={<main className="p-8 text-center">Loading your table...</main>}>
      <TableOrder />
    </Suspense>
  );
}