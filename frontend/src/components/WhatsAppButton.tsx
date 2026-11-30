"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./WhatsAppIcon";

// Staff pages do not need a customer chat button.
const HIDDEN_ON = ["/kitchen", "/login", "/inventory", "/tables"];

function ChatButton() {
  const pathname = usePathname();
  const href = whatsappLink("Hello! I have a question about the restaurant.");

  if (!href || HIDDEN_ON.some((path) => pathname.startsWith(path))) {
    return null;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      title="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition hover:scale-105 hover:bg-[#1ebe5b] focus:outline-none focus-visible:ring-4 focus-visible:ring-green-300"
    >
      <WhatsAppIcon className="h-8 w-8" />
    </a>
  );
}

export function WhatsAppButton() {
  return (
    <Suspense fallback={null}>
      <ChatButton />
    </Suspense>
  );
}