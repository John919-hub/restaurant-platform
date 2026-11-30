import { proxyToBackend } from "@/lib/backend";

export async function GET() {
  return proxyToBackend("/api/reservations");
}
export async function POST(request: Request) {
  return proxyToBackend("/api/reservations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  });
}