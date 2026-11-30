"use client";

import QRCode from "qrcode";
import { useEffect, useState } from "react";
import type { TableInfo } from "./api";

interface QrCardProps {
  table: TableInfo;
  baseUrl: string;
  busy: boolean;
  onNewCode: (id: number) => void;
}

export function QrCard({ table, baseUrl, busy, onNewCode }: QrCardProps) {
  const url = baseUrl ? `${baseUrl}/t/${table.qrToken}` : "";
  const [image, setImage] = useState("");

  useEffect(() => {
    if (!url) return;

    let active = true;

    QRCode.toDataURL(url, { width: 360, margin: 2, errorCorrectionLevel: "M" })
      .then((data) => {
        if (active) setImage(data);
      })
      .catch(() => {
        if (active) setImage("");
      });

    return () => {
      active = false;
    };
  }, [url]);

  function handleNewCode() {
    if (
      window.confirm(
        `Create a new QR code for table ${table.label}? The old printed code will stop working.`,
      )
    ) {
      onNewCode(table.id);
    }
  }

  return (
    <div className="break-inside-avoid rounded-xl bg-white p-5 text-center shadow-md print:border print:shadow-none">
      <p className="text-2xl font-bold">Table {table.label}</p>
      <p className="mb-2 text-sm text-gray-500 print:hidden">{table.seats} seats</p>

      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={`QR code for table ${table.label}`} className="mx-auto h-56 w-56" />
      ) : (
        <div className="mx-auto h-56 w-56" />
      )}

      <p className="mt-1 font-semibold">Scan to see the menu and order</p>
      <p className="mt-1 break-all text-xs text-gray-500 print:hidden">{url}</p>

      <button
        type="button"
        disabled={busy}
        onClick={handleNewCode}
        className="mt-3 rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-50 print:hidden"
      >
        New QR code
      </button>
    </div>
  );
}