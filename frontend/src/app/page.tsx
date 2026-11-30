"use client";

import { CartPanel } from "@/features/cart/CartPanel";
import { useCart } from "@/features/cart/useCart";
import { MenuCard } from "@/features/menu/menuCard";
import { useMenu } from "@/features/menu/useMenu";
import type { MenuItem } from "@/features/menu/types";
import { useCheckout } from "@/features/orders/useCheckout";
import { Footer } from "@/components/Footer";
import Link from "next/link";


export default function Home() {
  const { menuItems, loading, error } = useMenu();
  const cart = useCart();
  const checkout = useCheckout(cart.lines, cart.clear);

  function handleAdd(item: MenuItem) {
    checkout.dismissConfirmation();
    cart.add(item);
  }

  return (
    <main className="min-h-screen bg-gray-100 text-gray-900">
      <header className="relative bg-red-700 px-6 pb-8 pt-14 text-center text-white">
  <nav className="absolute right-4 top-4 flex gap-3">
    <Link
      href="/reservations"
      className="rounded-lg border border-white/50 px-3 py-1 text-sm font-semibold hover:bg-red-800"
    >
      Reserve a Table
    </Link>

    <Link
      href="/account"
      className="rounded-lg border border-white/50 px-3 py-1 text-sm font-semibold hover:bg-red-800"
      >
        My Account
      </Link>
    <Link
      href="/login"
      className="rounded-lg border border-white/50 px-3 py-1 text-sm font-semibold hover:bg-red-800"
    >
      Staff Login
    </Link>
  </nav>

  <h1 className="text-4xl font-bold">Restaurant Platform</h1>
  <p className="mt-2 text-lg">Delicious meals, freshly prepared for you!</p>
  
</header>

      <section className="mx-auto max-w-6xl px-6 py-10">
        <h2 className="mb-8 text-center text-3xl font-bold">Our Restaurant Menu</h2>

        {loading && <p className="text-center text-lg">Loading restaurant menu...</p>}

        {error && (
          <p className="rounded-lg bg-red-100 p-4 text-center text-red-700">{error}</p>
        )}

        {!loading && !error && menuItems.length === 0 && (
          <p className="text-center">No menu items available.</p>
        )}

        {!loading && !error && menuItems.length > 0 && (
          <div className="grid gap-8 lg:grid-cols-[1fr_22rem]">
            <div className="grid content-start gap-6 sm:grid-cols-2">
              {menuItems.map((item) => (
                <MenuCard key={item.id} item={item} onAdd={handleAdd} />
              ))}
            </div>

            <CartPanel
              lines={cart.lines}
              total={cart.total}
              onIncrease={cart.increase}
              onDecrease={cart.decrease}
              onRemove={cart.remove}
              checkout={checkout}
            />
          </div>
        )}
      </section>

      <Footer/>
    </main>
  );
}