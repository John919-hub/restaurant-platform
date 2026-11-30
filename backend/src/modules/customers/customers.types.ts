export type OtpChannel = "EMAIL" | "SMS";
export type OtpPurpose = "REGISTER" | "LOGIN";

export interface Customer {
  id: number;
  name: string;
  email: string | null;
  phone: string | null;
}