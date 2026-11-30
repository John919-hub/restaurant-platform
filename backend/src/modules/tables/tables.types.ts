export interface TableInfo {
  id: number;
  label: string;
  seats: number;
  qrToken: string;
}

export interface TableForOrder {
  id: number;
  label: string;
}

export interface OrderStatusInfo {
  status: string;
  paymentStatus: string;
}