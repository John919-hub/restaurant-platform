import { formatKSh } from "@/lib/format";
import type { MenuItem } from "./types";

interface MenuCardProps {
    item: MenuItem;
    onAdd: (item: MenuItem) => void;
}

export function MenuCard({item, onAdd}: MenuCardProps) {
    return (
        <div className="rounded-xl bg-white p-6 shadow-md transition hover:shadow-xl">
            <div className="mb-4 flex items-center justify-between">
                <span className="rounded-full bg-orange-100 px-3 py-1 text-sm text-orange-700">
                    {item.category}
                </span>

                <span
                className={`text-sm font-semibold ${
                    item.available ? "text-green-600" : "text-red-600"
                }`}
                >
                    {item.available ? "Available" : "Unavailable"}
                </span>
            </div>

            <h3 className="mb-3 text-xl font-bold">{item.name}</h3>

            <p className="mb-5 text-2xl font-bold text-red-700">
                {formatKSh(item.price)}
            </p>

            <button
            type="button"
            onClick={() => onAdd(item)}
            disabled={!item.available}
            className="rounded-lg bg-red-700 px-4 py-2 font-semibold text-white hover:bg-red-800 disabled:cursor-not-allowed disabled:bg-gray-300"
            >
                {item.available ? "Add to cart" : "Unavailable"}
            </button>
        </div>
    );
}