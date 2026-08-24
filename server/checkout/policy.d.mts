export function parseCheckoutRequest(value: unknown): { lines: { variantId: string; quantity: number }[] };
export function shippingForSubtotal(subtotal: number): { amount: number; display: string };
