import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export const API_URL = process.env.API_URL ?? "http://localhost:4000";

export async function proxyToBackend(path: string, init?: RequestInit) {
  const token = (await cookies()).get("staff_token")?.value;
  const headers = new Headers(init?.headers);

  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  try {
    const response = await fetch(`${API_URL}${path}`, {
      cache: "no-store",
      ...init,
      headers,
    });
    const data = await response.json();

    return NextResponse.json(data, { status: response.status });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the restaurant API." },
      { status: 502 },
    );
  }
}