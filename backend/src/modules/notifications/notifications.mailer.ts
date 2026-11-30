import { createTransport } from "nodemailer";
import type { Transporter } from "nodemailer";

let transporter: Transporter | null = null;

function getTransporter() {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return null;

  const port = Number(process.env.SMTP_PORT ?? 587);

  transporter = createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  return transporter;
}

export interface MailMessage {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
}

export async function sendMail(message: MailMessage): Promise<void> {
  const mailer = getTransporter();

  if (!mailer) {
    console.log(`[email skipped: SMTP is not set up] to=${message.to} subject="${message.subject}"`);
    return;
  }

  await mailer.sendMail({
    from: process.env.MAIL_FROM ?? process.env.SMTP_USER,
    ...message,
  });
}