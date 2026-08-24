import { render, screen } from "@testing-library/react";
import { it } from "vitest";

import { CheckoutView } from "@/src/components/checkout/checkout-page";
import type { Cart } from "@/src/cart/cart";

it("shows the exact empty-cart message", () => {
  const cart: Cart = { lines: [], subtotal: { amount: 0, currency: "USD" }, totalQuantity: 0 };
  render(<CheckoutView cart={cart} />);
  expect(screen.getByRole("heading", { name: "Your cart is empty" })).toBeVisible();
});
