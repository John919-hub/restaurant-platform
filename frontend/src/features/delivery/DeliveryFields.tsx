interface DeliveryFieldsProps {
  orderType: "PICKUP" | "DELIVERY";
  onTypeChange: (type: "PICKUP" | "DELIVERY") => void;
  address: string;
  onAddressChange: (address: string) => void;
}

export function DeliveryFields({
  orderType,
  onTypeChange,
  address,
  onAddressChange,
}: DeliveryFieldsProps) {
  return (
    <div className="mt-5 space-y-3">
      <div className="grid grid-cols-2 gap-2">
        {(["PICKUP", "DELIVERY"] as const).map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => onTypeChange(type)}
            className={`rounded-lg border px-3 py-2 font-semibold ${
              orderType === type
                ? "border-red-700 bg-red-50 text-red-700"
                : "border-gray-300 text-gray-700 hover:bg-gray-100"
            }`}
          >
            {type === "PICKUP" ? "Pickup" : "Delivery"}
          </button>
        ))}
      </div>

      {orderType === "DELIVERY" && (
        <textarea
          value={address}
          onChange={(e) => onAddressChange(e.target.value)}
          placeholder="Delivery address, with landmarks"
          rows={2}
          className="w-full rounded-lg border border-gray-300 px-3 py-2"
        />
      )}
    </div>
  );
}