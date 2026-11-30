import { proxyToBackend } from "@/lib/backend";

export async function PATCH(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  return proxyToBackend(`/api/reservations/${encodeURIComponent(id)}/confirm`, {
    method: "PATCH",
  });
}