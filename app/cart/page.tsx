import type { Metadata } from "next";
import { CartPage } from "@/src/components/cart/cart-page";

export const metadata: Metadata = {
  title: "Cart",
  robots: { index: false, follow: false },
};

export default function CartRoute() {
  return <CartPage />;
}
