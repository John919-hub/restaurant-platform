import { proxyToBackend } from "@/lib/backend";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ number: string }> },
) {
  const { number } = await context.params;

  return proxyToBackend(`/api/orders/${encodeURIComponent(number)}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  });
}