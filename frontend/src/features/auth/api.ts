export async function login(email: string, password: string): Promise<void> {
  let response: Response;

  try {
    response = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
  } catch {
    throw new Error("Unable to reach the restaurant. Please try again.");
  }

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error ?? "Could not log in.");
  }
}