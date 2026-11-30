import { proxyToBackend } from "@/lib/backend";

type Context = { params: Promise<{ id: string }> };

async function forward(method: "PATCH" | "POST", request: Request, context: Context) {
  const { id } = await context.params;

  return proxyToBackend(`/api/reservations/${encodeURIComponent(id)}/cancel`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  });
}

// Staff cancel.
export async function PATCH(request: Request, context: Context) {
  return forward("PATCH", request, context);
}

// Customer cancel (number and phone in the body).
export async function POST(request: Request, context: Context) {
  return forward("POST", request, context);
}