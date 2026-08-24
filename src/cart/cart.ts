import type { Product, ProductVariant } from "@/src/catalog/product-schema";
import type { Money } from "@/src/domain/contracts";

export interface CartLine {
  id: string;
  variantId: string;
  quantity: number;
  product: Product;
  variant: ProductVariant;
}

export interface Cart {
  lines: CartLine[];
  subtotal: Money;
  totalQuantity: number;
}

export const EMPTY_CART: Cart = {
  lines: [],
  subtotal: { amount: 0, currency: "USD" },
  totalQuantity: 0,
};
