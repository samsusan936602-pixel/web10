export const FREE_SHIPPING_THRESHOLD = 7500;
export const FLAT_SHIPPING_AMOUNT = 795;

export function parseCheckoutRequest(value) {
  if (!value || !Array.isArray(value.lines) || value.lines.length < 1 || value.lines.length > 50) {
    throw new Error("Cart must contain 1 to 50 lines");
  }

  return {
    lines: value.lines.map((line) => {
      if (
        !line ||
        typeof line.variantId !== "string" ||
        line.variantId.length === 0 ||
        !Number.isInteger(line.quantity) ||
        line.quantity < 1 ||
        line.quantity > 25
      ) {
        throw new Error("Invalid cart line");
      }
      return { variantId: line.variantId, quantity: line.quantity };
    }),
  };
}

export function shippingForSubtotal(subtotal) {
  return subtotal >= FREE_SHIPPING_THRESHOLD
    ? { amount: 0, display: "Free" }
    : { amount: FLAT_SHIPPING_AMOUNT, display: "$7.95" };
}
