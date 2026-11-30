const isProduction = () => process.env.NODE_ENV === "production";

export async function sendSms(to: string, message: string): Promise<void> {
  const provider = (process.env.SMS_PROVIDER ?? "console").toLowerCase();

  if (provider === "console") {
    if (isProduction()) {
      throw new Error("SMS_PROVIDER is console, which is not allowed in production.");
    }

    console.log(`[SMS console] to +${to}: ${message}`);
    return;
  }

  if (provider === "africastalking") {
    await sendWithAfricasTalking(to, message);
    return;
  }

  throw new Error(`Unknown SMS_PROVIDER: ${provider}`);
}

async function sendWithAfricasTalking(to: string, message: string): Promise<void> {
  const username = process.env.AT_USERNAME;
  const apiKey = process.env.AT_API_KEY;

  if (!username || !apiKey) {
    throw new Error("AT_USERNAME and AT_API_KEY must be set in .env");
  }

  const host =
    username === "sandbox"
      ? "https://api.sandbox.africastalking.com"
      : "https://api.africastalking.com";

  const body = new URLSearchParams({ username, to: `+${to}`, message });

  if (process.env.AT_SENDER_ID) {
    body.set("from", process.env.AT_SENDER_ID);
  }

  const response = await fetch(`${host}/version1/messaging`, {
    method: "POST",
    headers: {
      apiKey,
      Accept: "application/json",
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
  });

  const text = await response.text();

  if (!response.ok) {
    throw new Error(`Africa's Talking answered ${response.status}: ${text}`);
  }

  let status = "";

  try {
    status = JSON.parse(text)?.SMSMessageData?.Recipients?.[0]?.status ?? "";
  } catch {
    // Handled just below.
  }

  if (status !== "Success") {
    throw new Error(`Africa's Talking did not accept the message: ${text}`);
  }
}