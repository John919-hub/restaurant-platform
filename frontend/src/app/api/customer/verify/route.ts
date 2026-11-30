import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { API_URL } from "@/lib/backend";
import { CUSTOMER_COOKIE } from "@/lib/customerBackend";

export async function POST(request: Request) {
  const body = await request.text();

  try {
    const response = await fetch(`${API_URL}/api/customer-auth/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    (await cookies()).set(CUSTOMER_COOKIE, data.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 14,
    });

    return NextResponse.json({ customer: data.customer });
  } catch {
    return NextResponse.json({ error: "Unable to reach the restaurant API." }, { status: 502 });
  }
}