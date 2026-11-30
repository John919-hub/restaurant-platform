import { ReservationForm } from "@/features/reservations/ReservationForm";

export default function ReservationsPage() {
  return (
    <main className="min-h-screen bg-gray-100 px-6 py-12 text-gray-900">
      <div className="mx-auto max-w-md">
        <ReservationForm />
      </div>
    </main>
  );
}