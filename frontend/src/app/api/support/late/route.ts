import { proxyToBackend } from "@/lib/backend";

export async function POST(request: Request) {
return proxyToBackend("/api/support/late", {
    method: "POST",
    headers: { "Content-Type": "application/json"},
    body: await request.text(),
});
}