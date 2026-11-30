export interface CustomerProfile {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
}

interface CodeRequested {
  message: string;
  cooldownSeconds: number;
}

async function post<T>(path: string, body: unknown): Promise<T> {
  let response: Response;

  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
  } catch {
    throw new Error("Unable to reach the restaurant. Please try again.");
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(data?.error ?? `Something went wrong (error ${response.status}).`);
  }

  return data as T;
}

export const requestRegister = (name: string, identifier: string) =>
  post<CodeRequested>("/api/customer/register", { name, identifier });

export const requestLogin = (identifier: string) =>
  post<CodeRequested>("/api/customer/login", { identifier });

export const verifyCode = (identifier: string, code: string) =>
  post<{ customer: CustomerProfile }>("/api/customer/verify", { identifier, code });

export async function getMe(): Promise<CustomerProfile | null> {
  const response = await fetch("/api/customer/me", { cache: "no-store" });

  if (!response.ok) return null;

  return response.json();
}

export async function logout(): Promise<void> {
  await fetch("/api/customer/logout", { method: "POST" });
}