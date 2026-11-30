import { Suspense } from "react";
import { SupportForm } from "@/features/support/SupportForm";

export default function SupportPage() {
  return (
    <main className="min-h-screen bg-gray-100 px-6 py-12 text-gray-900">
      <div className="mx-auto max-w-md">
        <Suspense fallback={<p>Loading...</p>}>
          <SupportForm />
        </Suspense>
      </div>
    </main>
  );
}