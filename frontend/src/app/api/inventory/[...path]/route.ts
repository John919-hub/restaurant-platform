import { proxyToBackend } from "@/lib/backend";

type Context = { params: Promise<{ path: string[] }> };

async function forward(method: string, request: Request, context: Context) {
  const { path } = await context.params;
  const { search } = new URL(request.url);
  const hasBody = method !== "GET" && method !== "DELETE";

  return proxyToBackend(`/api/inventory/${path.map(encodeURIComponent).join("/")}${search}`, {
    method,
    headers: { "Content-Type": "application/json" },
    body: hasBody ? await request.text() : undefined,
  });
}

export const GET = (request: Request, context: Context) => forward("GET", request, context);
export const POST = (request: Request, context: Context) => forward("POST", request, context);
export const PUT = (request: Request, context: Context) => forward("PUT", request, context);
export const PATCH = (request: Request, context: Context) => forward("PATCH", request, context);
export const DELETE = (request: Request, context: Context) => forward("DELETE", request, context);