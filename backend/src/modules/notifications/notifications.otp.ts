import { sendMail } from "./notifications.mailer";
import { sendSms } from "./notifications.sms";
import { wrap } from "./notifications.templates";

export interface OtpDelivery {
  channel: "EMAIL" | "SMS";
  identifier: string;
  code: string;
  minutes: number;
}

export async function deliverOtp({ channel, identifier, code, minutes }: OtpDelivery): Promise<void> {
  // For testing only: shows the code in the backend tab. Ignored in production.
  if (process.env.OTP_DEV_LOG === "true" && process.env.NODE_ENV !== "production") {
    console.log(`[OTP DEV] ${identifier}: ${code}`);
  }

  if (channel === "SMS") {
    await sendSms(
      identifier,
      `Restaurant Platform: your code is ${code}. It expires in ${minutes} minutes. Do not share it.`,
    );
    return;
  }

  const text = [
    `Your Restaurant Platform code is ${code}.`,
    "",
    `It expires in ${minutes} minutes and works only once.`,
    "If you did not ask for it, you can ignore this message. Never share this code with anyone.",
  ].join("\n");

  const html = wrap(
    `<p>Your Restaurant Platform code is:</p>` +
      `<p style="font-size:28px;font-weight:bold;letter-spacing:4px">${code}</p>` +
      `<p>It expires in ${minutes} minutes and works only once.</p>` +
      `<p>If you did not ask for it, you can ignore this message. Never share this code with anyone.</p>`,
  );

  await sendMail({
    to: identifier,
    subject: `${code} is your Restaurant Platform code`,
    text,
    html,
  });
}
