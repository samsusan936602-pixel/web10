"use client";

import { create } from "zustand";
import { createLocalCartGateway } from "@/src/cart/local-cart-gateway";
import { EMPTY_CART, type Cart } from "@/src/cart/cart";
import { catalog } from "@/src/data/catalog";
import { createBrowserStorage } from "@/src/lib/browser-storage";

function gateway() {
  return createLocalCartGateway(
    createBrowserStorage(
      typeof window === "undefined" ? undefined : window.localStorage,
    ),
    catalog,
  );
}

interface CartState {
  cart: Cart;
  hydrated: boolean;
  message: string;
  load(): Promise<void>;
  add(variantId: string, quantity?: number): Promise<void>;
  update(lineId: string, quantity: number): Promise<void>;
  remove(lineId: string): Promise<void>;
  clear(): Promise<void>;
}

export const useCartStore = create<CartState>((set) => ({
  cart: EMPTY_CART,
  hydrated: false,
  message: "",
  async load() {
    set({ cart: await gateway().read(), hydrated: true });
  },
  async add(variantId, quantity = 1) {
    const cart = await gateway().add(variantId, quantity);
    set({ cart, hydrated: true, message: "Added to cart." });
  },
  async update(lineId, quantity) {
    set({ cart: await gateway().update(lineId, quantity), message: "Cart updated." });
  },
  async remove(lineId) {
    set({ cart: await gateway().remove(lineId), message: "Item removed." });
  },
  async clear() {
    set({ cart: await gateway().clear(), message: "Cart cleared." });
  },
}));
