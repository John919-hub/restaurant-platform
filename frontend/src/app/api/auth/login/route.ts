import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { API_URL } from "@/lib/backend";

export async function POST(request: Request) {
  const body = await request.text();

  try {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
    });
    const data = await response.json();

    if (!response.ok) {
      return NextResponse.json(data, { status: response.status });
    }

    (await cookies()).set("staff_token", data.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });

    return NextResponse.json({ user: data.user });
  } catch {
    return NextResponse.json(
      { error: "Unable to reach the restaurant API." },
      { status: 502 },
    );
  }
}