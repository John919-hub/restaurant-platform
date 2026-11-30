import { AppError } from "../../utils/AppError";
import { queryStkPush, sendStkPush } from "./mpesa.client";
import {
  createPayment,
  findLatestPayment,
  findOrderForPayment,
  findOtherPaidPayment,
  findPaymentByCheckoutId,
  markPaymentFailed,
  markPaymentPaid,
  setReceipt,
} from "./payments.repository";
import type { MpesaCallbackBody, PaymentStatusResult } from "./payments.types";

const RESEND_AFTER_SECONDS = 60; // no new prompt while a fresh one is still waiting
const QUERY_AFTER_SECONDS = 25; // then start asking Safaricom if no callback has arrived
const QUERY_EVERY_SECONDS = 10;

const lastQueried = new Map<number, number>();
const ageSeconds = (date: Date) => (Date.now() - date.getTime()) / 1000;

type PaymentRow = NonNullable<Awaited<ReturnType<typeof findLatestPayment>>>;

function toMsisdn(phone: string): string {
  const digits = phone.replace(/\D/g, "");

  if (digits.startsWith("254")) return digits;
  if (digits.startsWith("0")) return `254${digits.slice(1)}`;

  return digits;
}

function friendlyReason(code: number, desc: string): string {
  if (code === 1) return "There was not enough money in the M-Pesa account.";
  if (code === 1032) return "The payment request was cancelled.";
  if (code === 1037) return "The request timed out. Please try again.";

  return desc || "The payment was not completed.";
}

async function applyResult(payment: PaymentRow, code: number, desc: string, receipt: string) {
  if (code === 0) {
    const other = await findOtherPaidPayment(payment.orderId, payment.id);

    if (other) {
      console.warn(
        `Order ${payment.orderId} was paid twice (payments ${other.id} and ${payment.id}). Refund one.`,
      );
    }

    await markPaymentPaid(payment.id, payment.orderId, receipt);
    return;
  }

  await markPaymentFailed(payment.id, friendlyReason(code, desc));
}

export async function startMpesaPayment(orderNumber: number, phone?: string) {
  const order = await findOrderForPayment(orderNumber);

  if (!order) throw new AppError(404, "Order not found.");
  if (order.paymentStatus === "PAID") throw new AppError(409, "This order is already paid.");
  if (order.status === "CANCELLED") throw new AppError(400, "This order was cancelled.");

  const latest = await findLatestPayment(order.id);

  if (latest && latest.status === "PENDING" && ageSeconds(latest.createdAt) < RESEND_AFTER_SECONDS) {
    throw new AppError(409, "A payment request was just sent. Please check your phone.");
  }

  const msisdn = toMsisdn(phone ?? order.phone);

  const { checkoutRequestId } = await sendStkPush({
    phone: msisdn,
    amount: order.total,
    reference: `ORD${orderNumber}`,
  });

  await createPayment({ orderId: order.id, amount: order.total, phone: msisdn, checkoutRequestId });

  return { message: "Check your phone and enter your M-Pesa PIN." };
}

export async function handleMpesaCallback(body: unknown) {
  const callback = (body as MpesaCallbackBody)?.Body?.stkCallback;

  if (!callback?.CheckoutRequestID || typeof callback.ResultCode !== "number") return;

  // Only trust payments we started ourselves.
  const payment = await findPaymentByCheckoutId(callback.CheckoutRequestID);

  if (!payment) {
    console.warn("M-Pesa callback for an unknown payment:", callback.CheckoutRequestID);
    return;
  }

  const items = callback.CallbackMetadata?.Item ?? [];
  const value = (name: string) => items.find((i) => i.Name === name)?.Value;
  const receipt = String(value("MpesaReceiptNumber") ?? "");

  // Already settled by a status check: just fill in the receipt number if it is missing.
  if (payment.status !== "PENDING") {
    if (payment.status === "PAID" && !payment.mpesaReceipt && receipt) {
      await setReceipt(payment.id, receipt);
    }

    return;
  }

  if (callback.ResultCode !== 0) {
    await applyResult(payment, callback.ResultCode, String(callback.ResultDesc ?? ""), "");
    return;
  }

  if (Number(value("Amount")) < payment.amount) {
    console.error("M-Pesa amount is less than the order total, check manually:", callback.CheckoutRequestID);
    await markPaymentFailed(payment.id, "The amount paid was less than the order total. Please contact us.");
    return;
  }

  await applyResult(payment, 0, "", receipt);
}

export async function getOrderPaymentStatus(orderNumber: number): Promise<PaymentStatusResult> {
  const order = await findOrderForPayment(orderNumber);

  if (!order) throw new AppError(404, "Order not found.");

  if (order.paymentStatus === "PAID") {
    return { paymentStatus: "PAID", attempt: "PAID", message: "" };
  }

  let latest = await findLatestPayment(order.id);

  // If the callback never arrives (for example your tunnel is down), ask Safaricom directly.
  if (
    latest &&
    latest.status === "PENDING" &&
    latest.checkoutRequestId &&
    ageSeconds(latest.createdAt) > QUERY_AFTER_SECONDS &&
    Date.now() - (lastQueried.get(latest.id) ?? 0) > QUERY_EVERY_SECONDS * 1000
  ) {
    lastQueried.set(latest.id, Date.now());

    const result = await queryStkPush(latest.checkoutRequestId).catch(() => null);

    if (result) {
      await applyResult(latest, result.resultCode, result.resultDesc, "");
      latest = await findLatestPayment(order.id);
    }
  }

  if (!latest) return { paymentStatus: "UNPAID", attempt: "NONE", message: "" };

  if (latest.status === "PAID") return { paymentStatus: "PAID", attempt: "PAID", message: "" };

  if (latest.status === "FAILED") {
    return {
      paymentStatus: "UNPAID",
      attempt: "FAILED",
      message: latest.resultDesc ?? "The payment was not completed.",
    };
  }

  return { paymentStatus: "UNPAID", attempt: "PENDING", message: "" };
}