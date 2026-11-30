import { proxyToBackend } from "@/lib/backend";

export async function POST(request: Request) {
  return proxyToBackend("/api/customer-auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  });
}