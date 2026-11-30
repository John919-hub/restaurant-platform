const FLAT_DELIVERY_FEE = 150;

// One place to change later: zones, distance, free delivery over an amount, etc.
export function calculateDeliveryFee(): number {
    return FLAT_DELIVERY_FEE;
}

// The agreed delivery time: now plus DELIVERY_PROMISE_MINUTES (default 45).
export function calculatePromisedAt(): Date {
    const minutes = Number(process.env.DELIVERY_PROMISE_MINUTES);
    const wait = Number.isFinite(minutes) && minutes > 0 ? minutes : 45;

    return new Date(Date.now() + wait * 60_000);
}