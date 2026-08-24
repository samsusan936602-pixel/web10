import { render, screen } from "@testing-library/react";
import { CartView } from "@/src/components/cart/cart-page";
import type { Cart } from "@/src/cart/cart";

const emptyCart: Cart = {
  lines: [],
  subtotal: { amount: 0, currency: "USD" },
  totalQuantity: 0,
};

it("renders a formal empty cart", () => {
  render(<CartView cart={emptyCart} onUpdate={() => {}} onRemove={() => {}} onClear={() => {}} />);

  expect(screen.getByRole("heading", { name: /your cart is ready when you are/i })).toBeVisible();
  expect(screen.getByRole("link", { name: /shop protection/i })).toHaveAttribute(
    "href",
    "/collections/all/",
  );
  expect(screen.getByText(/delivery charges and taxes before checkout/i)).toBeVisible();
});
