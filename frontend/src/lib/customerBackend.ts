import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { API_URL } from "@/lib/backend";

export const CUSTOMER_COOKIE = "customer_token";

export async function proxyCustomer(path: string, init?: RequestInit) {
  const token = (await cookies()).get(CUSTOMER_COOKIE)?.value;
  const headers = new Headers(init?.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const response = await fetch(`${API_URL}${path}`, { ...init, cache: "no-store", headers });
    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json({ error: "Unable to reach the restaurant API." }, { status: 502 });
  }
}