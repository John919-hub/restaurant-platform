"use client";

import type { useAccount } from "./useAccount";

type Account = ReturnType<typeof useAccount>;

export function AuthForm({ account: a }: { account: Account }) {
  const tab = (active: boolean) =>
    `flex-1 rounded-lg px-4 py-2 font-semibold ${
      active ? "bg-red-700 text-white" : "bg-gray-100 text-gray-700 hover:bg-gray-200"
    }`;

  return (
    <div className="space-y-4 rounded-xl bg-white p-8 shadow-md">
      <div className="flex gap-2">
        <button type="button" onClick={() => a.setMode("login")} className={tab(a.mode === "login")}>
          Sign in
        </button>
        <button type="button" onClick={() => a.setMode("register")} className={tab(a.mode === "register")}>
          Create account
        </button>
      </div>

      {a.step === "details" ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            a.sendCode();
          }}
          className="space-y-4"
        >
          {a.mode === "register" && (
            <input
              value={a.name}
              onChange={(e) => a.setName(e.target.value)}
              placeholder="Your name"
              autoComplete="name"
              className="w-full rounded-lg border border-gray-300 px-3 py-2"
            />
          )}

          <input
            value={a.identifier}
            onChange={(e) => a.setIdentifier(e.target.value)}
            placeholder="Email or phone, e.g. 0712345678"
            autoComplete="username"
            className="w-full rounded-lg border border-gray-300 px-3 py-2"
          />

          <p className="text-sm text-gray-500">
            We will send a one-time code to this email address or phone number. There is no password
            to remember.
          </p>

          {a.error && <p className="rounded-lg bg-red-100 p-3 text-sm text-red-700">{a.error}</p>}

          <button
            type="submit"
            disabled={a.busy}
            className="w-full rounded-lg bg-red-700 px-4 py-3 font-semibold text-white hover:bg-red-800 disabled:bg-gray-300"
          >
            {a.busy ? "Sending..." : "Send code"}
          </button>
        </form>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            a.verify();
          }}
          className="space-y-4"
        >
          <p className="text-sm text-gray-600">
            Enter the code sent to <strong>{a.identifier}</strong>.
          </p>

          {a.info && <p className="rounded-lg bg-green-100 p-3 text-sm text-green-800">{a.info}</p>}

          <input
            value={a.code}
            onChange={(e) => a.setCode(e.target.value.replace(/\D/g, "").slice(0, 8))}
            placeholder="Code"
            inputMode="numeric"
            autoComplete="one-time-code"
            autoFocus
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-center text-2xl tracking-widest"
          />

          {a.error && <p className="rounded-lg bg-red-100 p-3 text-sm text-red-700">{a.error}</p>}

          <button
            type="submit"
            disabled={a.busy || a.code.length < 6}
            className="w-full rounded-lg bg-red-700 px-4 py-3 font-semibold text-white hover:bg-red-800 disabled:bg-gray-300"
          >
            {a.busy ? "Checking..." : a.mode === "register" ? "Create my account" : "Sign in"}
          </button>

          <div className="flex items-center justify-between text-sm">
            <button
              type="button"
              disabled={a.busy || a.cooldown > 0}
              onClick={a.sendCode}
              className="font-semibold text-red-700 underline disabled:text-gray-400 disabled:no-underline"
            >
              {a.cooldown > 0 ? `Send a new code in ${a.cooldown}s` : "Send a new code"}
            </button>
            <button type="button" onClick={a.changeDetails} className="text-gray-600 underline">
              Use different details
            </button>
          </div>
        </form>
      )}
    </div>
  );
}