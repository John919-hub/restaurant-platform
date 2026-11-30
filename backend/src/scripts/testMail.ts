import "dotenv/config";
import { sendMail } from "../modules/notifications/notifications.mailer";

async function main() {
  const to = process.argv[2];

  if (!to) {
    console.log("Usage: npx tsx src/scripts/testMail.ts ngangajohn919@gmail.com");
    return;
  }

  await sendMail({
    to,
    subject: "Test email from Restaurant Platform",
    text: "If you can read this, email is working.",
    html: "<p>If you can read this, email is working.</p>",
  });

  console.log("Done. Check the inbox and the spam folder.");
}

main()
  .catch((err) => console.error("Failed:", err))
  .finally(() => process.exit(0));