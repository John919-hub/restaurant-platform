import { prisma } from "../../config/database";

export const findOrderForPayment = (number: number) =>
  prisma.order.findUnique({
    where: { id: number },
    select: { id: true, phone: true, total: true, status: true, paymentStatus: true },
  });

export const findLatestPayment = (orderId: number) =>
  prisma.payment.findFirst({ where: { orderId }, orderBy: { createdAt: "desc" } });

export const createPayment = (data: {
  orderId: number;
  amount: number;
  phone: string;
  checkoutRequestId: string;
}) => prisma.payment.create({ data: { ...data, method: "MPESA", status: "PENDING" } });

export const findPaymentByCheckoutId = (checkoutRequestId: string) =>
  prisma.payment.findUnique({ where: { checkoutRequestId } });

export const findOtherPaidPayment = (orderId: number, exceptId: number) =>
  prisma.payment.findFirst({ where: { orderId, status: "PAID", NOT: { id: exceptId } } });

export const markPaymentFailed = (paymentId: number, resultDesc: string) =>
  prisma.payment.update({ where: { id: paymentId }, data: { status: "FAILED", resultDesc } });

export const setReceipt = (paymentId: number, receipt: string) =>
  prisma.payment.update({ where: { id: paymentId }, data: { mpesaReceipt: receipt } });

export async function markPaymentPaid(paymentId: number, orderId: number, receipt: string) {
  await prisma.$transaction([
    prisma.payment.update({
      where: { id: paymentId },
      data: { status: "PAID", mpesaReceipt: receipt || null, resultDesc: "Paid" },
    }),
    prisma.order.update({ where: { id: orderId }, data: { paymentStatus: "PAID" } }),
  ]);
}
