export interface MpesaCallbackBody {
  Body?: {
    stkCallback?: {
      MerchantRequestID?: string;
      CheckoutRequestID?: string;
      ResultCode?: number;
      ResultDesc?: string;
      CallbackMetadata?: { Item?: { Name: string; Value?: string | number }[] };
    };
  };
}

export interface PaymentStatusResult {
  paymentStatus: "UNPAID" | "PAID";
  attempt: "NONE" | "PENDING" | "PAID" | "FAILED";
  message: string;
}