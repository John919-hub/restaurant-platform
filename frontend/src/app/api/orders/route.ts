import { proxyToBackend } from "@/lib/backend";

export async function GET() {
  return proxyToBackend("/api/orders");
}

export async function POST(request: Request) {
  return proxyToBackend("/api/orders", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: await request.text(),
  });
}