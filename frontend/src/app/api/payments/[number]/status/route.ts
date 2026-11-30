import { proxyToBackend } from "@/lib/backend";

export async function GET(
  _request: Request,
  context: { params: Promise<{ number: string }> },
) {
  const { number } = await context.params;

  return proxyToBackend(`/api/payments/order/${encodeURIComponent(number)}/status`);
}