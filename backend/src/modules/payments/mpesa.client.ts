
import { AppError } from "../../utils/AppError";

const isProduction = () => process.env.MPESA_ENV === "production";
const isMock = () => process.env.MPESA_MOCK === "true" && !isProduction();

const baseUrl = () =>
  isProduction()
    ? "https://api.safaricom.co.ke"
    : "https://sandbox.safaricom.co.ke";

function env(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not set in .env`);
  }

  return value;
}

// Daraja expects Nairobi time (UTC+3).
function timestamp(date: Date): string {
  const eat = new Date(date.getTime() + 3 * 60 * 60 * 1000);
  const p = (n: number) => String(n).padStart(2, "0");

  return `${eat.getUTCFullYear()}${p(eat.getUTCMonth() + 1)}${p(eat.getUTCDate())}${p(eat.getUTCHours())}${p(eat.getUTCMinutes())}${p(eat.getUTCSeconds())}`;
}

let cachedToken: {
  value: string;
  expiresAt: number;
} | null = null;

// Generate Daraja access token.
async function getAccessToken(): Promise<string> {
  if (cachedToken && Date.now() < cachedToken.expiresAt) {
    console.log("[MPESA] Using cached access token.");
    return cachedToken.value;
  }

  console.log("[MPESA] Requesting Daraja access token...");

  const credentials = Buffer.from(
    `${env("MPESA_CONSUMER_KEY")}:${env("MPESA_CONSUMER_SECRET")}`,
  ).toString("base64");

  let response: Response;

  try {
    response = await fetch(
      `${baseUrl()}/oauth/v1/generate?grant_type=client_credentials`,
      {
        headers: {
          Authorization: `Basic ${credentials}`,
        },
      },
    );
  } catch (error) {
    console.error("[MPESA] Access token network error:", error);

    throw new AppError(
      502,
      "M-Pesa is unreachable right now. Please try again.",
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok || !data?.access_token) {
    console.error("[MPESA] Access token request failed:", {
      status: response.status,
      response: data,
    });

    cachedToken = null;

    throw new AppError(
      502,
      "M-Pesa authentication failed. Check your Daraja credentials.",
    );
  }

  const seconds = Number(data.expires_in) || 3000;

  cachedToken = {
    value: data.access_token,
    expiresAt: Date.now() + Math.max(seconds - 60, 1) * 1000,
  };

  console.log("[MPESA] Access token generated successfully.");

  return cachedToken.value;
}

// Generate STK Push password and timestamp.
function passwordAndStamp() {
  const shortcode = env("MPESA_SHORTCODE");
  const stamp = timestamp(new Date());

  const password = Buffer.from(
    `${shortcode}${env("MPESA_PASSKEY")}${stamp}`,
  ).toString("base64");

  return {
    shortcode,
    stamp,
    password,
  };
}

// Send STK Push request.
export async function sendStkPush(params: {
  phone: string;
  amount: number;
  reference: string;
}) {
  if (isMock()) {
    console.log(
      `[MPESA MOCK] STK push to ${params.phone} for KSh ${params.amount}`,
    );

    return {
      checkoutRequestId: `MOCK-${Date.now()}`,
    };
  }

  console.log("[MPESA] Starting STK Push...");
  console.log("[MPESA] Environment:", process.env.MPESA_ENV);
  console.log("[MPESA] Mock mode:", process.env.MPESA_MOCK);
  console.log("[MPESA] Phone ending:", params.phone.slice(-3));
  console.log("[MPESA] Amount:", params.amount);
  console.log("[MPESA] Reference:", params.reference);

  const { shortcode, stamp, password } = passwordAndStamp();

  const base = env("MPESA_CALLBACK_BASE_URL").replace(/\/+$/, "");

  const callbackUrl =
    `${base}/api/payments/mpesa/callback/${env("MPESA_CALLBACK_SECRET")}`;

  const token = await getAccessToken();

  let response: Response;

  try {
    console.log("[MPESA] Sending STK Push request to Daraja...");

    response = await fetch(
      `${baseUrl()}/mpesa/stkpush/v1/processrequest`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          BusinessShortCode: shortcode,
          Password: password,
          Timestamp: stamp,

          TransactionType:
            process.env.MPESA_TRANSACTION_TYPE ||
            "CustomerPayBillOnline",

          Amount: params.amount,
          PartyA: params.phone,
          PartyB: process.env.MPESA_PARTY_B || shortcode,
          PhoneNumber: params.phone,

          CallBackURL: callbackUrl,

          AccountReference: params.reference,
          TransactionDesc: "Order payment",
        }),
      },
    );
  } catch (error) {
    console.error("[MPESA] STK Push network error:", error);

    throw new AppError(
      502,
      "M-Pesa is unreachable right now. Please try again.",
    );
  }

  const data = await response.json().catch(() => ({})) as {
    ResponseCode?: string;
    ResponseDescription?: string;
    CheckoutRequestID?: string;
    CustomerMessage?: string;
    errorCode?: string;
    errorMessage?: string;
  };

  console.log("[MPESA] HTTP Status:", response.status);
  console.log("[MPESA] Daraja Response:", data);

  if (
    !response.ok ||
    data.ResponseCode !== "0" ||
    !data.CheckoutRequestID
  ) {
    console.error("[MPESA] STK Push failed:", {
      status: response.status,
      response: data,
    });

    throw new AppError(
      502,
      data.errorMessage ||
        data.ResponseDescription ||
        "M-Pesa could not start the payment. Please try again.",
    );
  }

  console.log("[MPESA] STK Push accepted successfully.");

  return {
    checkoutRequestId: data.CheckoutRequestID,
  };
}

// Query Safaricom for the status of an STK Push request.
export async function queryStkPush(
  checkoutRequestId: string,
): Promise<{
  resultCode: number;
  resultDesc: string;
} | null> {
  if (isMock()) {
    return null;
  }

  console.log("[MPESA] Checking STK Push status...");

  const { shortcode, stamp, password } = passwordAndStamp();

  const token = await getAccessToken();

  let response: Response;

  try {
    response = await fetch(
      `${baseUrl()}/mpesa/stkpushquery/v1/query`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          BusinessShortCode: shortcode,
          Password: password,
          Timestamp: stamp,
          CheckoutRequestID: checkoutRequestId,
        }),
      },
    );
  } catch (error) {
    console.error("[MPESA] STK Query network error:", error);
    return null;
  }

  const data = await response.json().catch(() => null) as {
    ResultCode?: string | number;
    ResultDesc?: string;
    errorCode?: string;
    errorMessage?: string;
  } | null;

  console.log("[MPESA] STK Query HTTP Status:", response.status);
  console.log("[MPESA] STK Query Response:", data);

  // Safaricom may not yet have a final result.
  if (!data || data.ResultCode === undefined) {
    return null;
  }

  return {
    resultCode: Number(data.ResultCode),
    resultDesc: String(data.ResultDesc ?? ""),
  };
}
