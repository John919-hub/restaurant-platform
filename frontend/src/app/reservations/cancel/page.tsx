import { Suspense } from "react";
import { CancelForm } from "@/features/reservations/CancelForm";

export default function CancelReservationPage() {
  return (
    <main className="min-h-screen bg-gray-100 px-6 py-12 text-gray-900">
      <div className="mx-auto max-w-md">
        <Suspense fallback={<p>Loading...</p>}>
         <CancelForm />
        </Suspense>
      </div>
    </main>
  );
}