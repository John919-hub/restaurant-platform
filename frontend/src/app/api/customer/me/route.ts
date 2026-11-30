import { proxyCustomer } from "@/lib/customerBackend";

export async function GET() {
    return proxyCustomer("/api/customer-auth/me");
}