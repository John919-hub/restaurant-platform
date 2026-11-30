import { proxyToBackend } from "@/lib/backend";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  return proxyToBackend(`/api/tables/${encodeURIComponent(id)}/rotate`, { method: "POST" });
}