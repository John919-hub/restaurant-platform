export const ROLES = ["CUSTOMER", "CASHIER", "KITCHEN", "RIDER", "MANAGER", "ADMIN"] as const;

export type Role = (typeof ROLES)[number];

export interface AuthUser {
  id: number;
  name: string;
  role: Role;
}