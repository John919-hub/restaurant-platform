export interface Reservation {
  id: number;
  tableLabel: string;
  name: string;
  email: string | null;
  phone: string;
  partySize: number;
  startsAt: string;
  endsAt: string;
  status: string;
}