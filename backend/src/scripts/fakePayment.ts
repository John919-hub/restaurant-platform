import "dotenv/config";
import { prisma } from "../config/database";

async function main() {
  const [orderArg, mode = "success"] = process.argv.slice(2);
  const orderNumber = Number(orderArg);

  if (!Number.isInteger(orderNumber) || !["success", "cancel"].includes(mode)) {
    console.log("Usage: npx tsx src/scripts/fakePayment.ts <orderNumber> [success|cancel]");
    return;
  }

  if (process.env.MPESA_ENV === "production") {
    console.log("Refusing to run against production.");
    return;
  }

  const secret = process.env.MPESA_CALLBACK_SECRET;

  if (!secret) {
    console.log("MPESA_CALLBACK_SECRET is not set in .env");
    return;
  }

  const order = await prisma.order.findUnique({ where: { id: orderNumber } });

  if (!order) {
    console.log("Order not found.");
    return;
  }

  let payment = await prisma.payment.findFirst({
    where: { orderId: order.id, status: "PENDING" },
    orderBy: { createdAt: "desc" },
  });

  if (!payment) {
    payment = await prisma.payment.create({
      data: {
        orderId: order.id,
        amount: order.total,
        phone: order.phone,
        method: "MPESA",
        status: "PENDING",
        checkoutRequestId: `MOCK-${Date.now()}`,
      },
    });
  }

  const stkCallback =
    mode === "success"
      ? {
          MerchantRequestID: "mock",
          CheckoutRequestID: payment.checkoutRequestId,
          ResultCode: 0,
          ResultDesc: "The service request is processed successfully.",
          CallbackMetadata: {
            Item: [
              { Name: "Amount", Value: payment.amount },
              { Name: "MpesaReceiptNumber", Value: `MOCK${Date.now()}` },
              { Name: "PhoneNumber", Value: Number(payment.phone) },
            ],
          },
        }
      : {
          MerchantRequestID: "mock",
          CheckoutRequestID: payment.checkoutRequestId,
          ResultCode: 1032,
          ResultDesc: "Request canceled by user.",
        };

  const url = `http://localhost:${process.env.PORT ?? 4000}/api/payments/mpesa/callback/${secret}`;

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ Body: { stkCallback } }),
  });

  console.log(`Fake ${mode} callback sent for order ${orderNumber}. The server answered ${response.status}.`);
}

main()
  .catch(console.error)
  .finally(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });