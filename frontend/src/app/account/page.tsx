
"use client";

import Link from "next/link";
import { AuthForm } from "@/features/account/AuthForm";
import { useAccount } from "@/features/account/useAccount";

export default function AccountPage() {
  const account = useAccount();
  const { customer } = account;

  return (
    <main className="min-h-screen bg-gray-100 px-6 py-12 text-gray-900">
      <div className="mx-auto max-w-md space-y-4">
        <h1 className="text-center text-3xl font-bold">
          My account
        </h1>

        {account.loading ? (
          <p className="text-center">Loading...</p>
        ) : customer ? (
          <div className="space-y-3 rounded-xl bg-white p-8 shadow-md">
            <p className="text-xl font-semibold">
              Hello, {customer.name}
            </p>

            {customer.email && (
              <p className="text-gray-600">
                Email: {customer.email}
              </p>
            )}

            {customer.phone && (
              <p className="text-gray-600">
                Phone: {customer.phone.startsWith("254")
                  ? "0" + customer.phone.slice(3)
                  : customer.phone}
              </p>
            )}

            <Link
              href="/"
              className="block rounded-lg bg-red-700 px-4 py-3 text-center font-semibold text-white hover:bg-red-800"
            >
              Order food
            </Link>

            <button
              type="button"
              onClick={account.signOut}
              className="w-full rounded-lg border border-gray-300 px-4 py-2 hover:bg-gray-100"
            >
              Sign out
            </button>
          </div>
        ) : (
          <AuthForm account={account} />
        )}

        {!customer && !account.loading && (
          <p className="text-center text-sm">
            <Link href="/" className="underline">
              Back to the menu
            </Link>
          </p>
        )}
      </div>
    </main>
  );
}
