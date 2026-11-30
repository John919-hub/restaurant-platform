import { proxyToBackend } from "@/lib/backend";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  return proxyToBackend(`/api/menu/${encodeURIComponent(id)}/availability`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: await request.text(),
  });
}