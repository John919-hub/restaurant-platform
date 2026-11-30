import { proxyToBackend } from "@/lib/backend";

export async function GET() {
  return proxyToBackend("/api/tables");
}

export async function POST(request: Request) {
  return proxyToBackend("/api/tables", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  });
}