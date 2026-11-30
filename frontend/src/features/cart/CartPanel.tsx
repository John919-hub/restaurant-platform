import { formatKSh } from "@/lib/format";
import { DELIVERY_FEE } from "../delivery/constants";
import { DeliveryFields } from "../delivery/DeliveryFields";
import type { useCheckout } from "../orders/useCheckout";
import type { CartLine } from "./types";
import { PayWithMpesa } from "../payments/PayWithMpesa";
import { WhatsAppLink } from "@/components/WhatsAppLink";
import Link from "next/link";


interface CartPanelProps {
  lines: CartLine[];
  total: number;
  onIncrease: (id: string) => void;
  onDecrease: (id: string) => void;
  onRemove: (id: string) => void;
  checkout: ReturnType<typeof useCheckout>;
}

export function CartPanel({
  lines,
  total,
  onIncrease,
  onDecrease,
  onRemove,
  checkout,
}: CartPanelProps) {
  const isDelivery = checkout.orderType === "DELIVERY";
  const grandTotal = total + (isDelivery ? DELIVERY_FEE : 0);

  return (
    <aside className="h-fit rounded-xl bg-white p-6 shadow-md lg:sticky lg:top-6">
      <h2 className="mb-4 text-2xl font-bold">Your Order</h2>

      {checkout.placedOrder && (
        <div className="mb-4 rounded-lg bg-green-100 p-3 text-green-800">
          <p>
            Order #{checkout.placedOrder.number} placed! Total:{" "}
            {formatKSh(checkout.placedOrder.total)}.
          </p>

          <p className="mt-2 text-sm" >
            Delivery running late?{" "}
            <Link href={`/support?order=${checkout.placedOrder.number}`} className="font-semibold underline">
              Contact support
            </Link>
          </p>

          <p className="mt-2 text-sm">
            <WhatsAppLink
            message={`Hello, I have a question about my order #${checkout.placedOrder.number}.`}
            label="Chat about this order on WhatsApp"
            className="text-green-900 underline"
            />
          </p>

         <PayWithMpesa
            key={checkout.placedOrder.number}
            orderNumber={checkout.placedOrder.number}
            total={checkout.placedOrder.total}
            defaultPhone={checkout.phone}
          />
        </div>
      )}

      {lines.length === 0 ? (
        <p className="py-6 text-center text-gray-500">
          Your cart is empty. Add a meal to get started.
        </p>
      ) : (
        <>
          <ul className="divide-y divide-gray-200">
            {lines.map(({ item, quantity }) => (
              <li key={item.id} className="py-4">
                <div className="flex justify-between gap-3">
                  <p className="font-semibold">{item.name}</p>
                  <button
                    type="button"
                    onClick={() => onRemove(item.id)}
                    className="text-sm text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => onDecrease(item.id)}
                      className="h-8 w-8 rounded-full border border-gray-300 font-bold hover:bg-gray-100"
                    >
                      −
                    </button>
                    <span className="w-6 text-center font-semibold">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => onIncrease(item.id)}
                      className="h-8 w-8 rounded-full border border-gray-300 font-bold hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>

                  <p className="font-bold">{formatKSh(item.price * quantity)}</p>
                </div>
              </li>
            ))}
          </ul>

          {isDelivery && (
            <div className="mt-4 flex justify-between text-gray-600">
              <span>Delivery fee</span>
              <span>{formatKSh(DELIVERY_FEE)}</span>
            </div>
          )}

          <div className="mt-4 flex justify-between border-t border-gray-200 pt-4">
            <span className="text-lg font-semibold">Total</span>
            <span className="text-2xl font-bold text-red-700">{formatKSh(grandTotal)}</span>
          </div>

          <DeliveryFields
            orderType={checkout.orderType}
            onTypeChange={checkout.setOrderType}
            address={checkout.deliveryAddress}
            onAddressChange={checkout.setDeliveryAddress}
          />

          <div className="mt-5 space-y-3">
            <input
              type="text"
              value={checkout.customerName}
              onChange={(e) => checkout.setCustomerName(e.target.value)}
              placeholder="Your name"
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />

            <input
              type="tel"
              value={checkout.phone}
              onChange={(e) => checkout.setPhone(e.target.value)}
              placeholder="Phone, e.g. 0712345678"
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />

            <input
              type="email"
              value={checkout.customerEmail}
              onChange={(e) => checkout.setCustomerEmail(e.target.value)}
              placeholder="Email for order updates (optional)"
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          </div>

          {checkout.error && (
            <p className="mt-3 rounded-lg bg-red-100 p-3 text-sm text-red-700">
              {checkout.error}
            </p>
          )}

          <button
            type="button"
            onClick={checkout.placeOrder}
            disabled={checkout.placing}
            className="mt-5 w-full rounded-lg bg-red-700 px-4 py-3 text-lg font-semibold text-white hover:bg-red-800 disabled:bg-gray-300"
          >
            {checkout.placing ? "Placing order..." : "Place Order"}
          </button>
        </>
      )}
    </aside>
  );
}