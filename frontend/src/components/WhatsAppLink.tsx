import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "./WhatsAppIcon";

interface WhatsAppLinkProps {
  message?: string;
  label?: string;
  className?: string;
}

export function WhatsAppLink({
  message,
  label = "Chat on WhatsApp",
  className = "",
}: WhatsAppLinkProps) {
  const href = whatsappLink(message);

  if (!href) {
    return null;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-2 font-semibold ${className}`}
    >
      <WhatsAppIcon className="h-5 w-5" />
      {label}
    </a>
  );
}