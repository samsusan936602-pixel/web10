"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useEffect } from "react";
import { useCartStore } from "@/src/cart/use-cart-store";

export function CartLink() {
  const totalQuantity = useCartStore((state) => state.cart.totalQuantity);
  const hydrated = useCartStore((state) => state.hydrated);
  const load = useCartStore((state) => state.load);

  useEffect(() => {
    if (!hydrated) void load();
  }, [hydrated, load]);

  return (
    <Link
      href="/cart/"
      aria-label={`Cart, ${totalQuantity} ${totalQuantity === 1 ? "item" : "items"}`}
      className="inline-flex min-h-11 items-center gap-2 rounded-full px-2 text-sm font-semibold hover:bg-[var(--warm-white)]"
    >
      <ShoppingBag aria-hidden="true" size={18} strokeWidth={1.7} />
      <span className="hidden sm:inline">Cart</span>
      <span
        aria-hidden="true"
        className="inline-grid size-6 place-items-center rounded-full bg-[var(--ultraviolet)] text-xs text-white"
      >
        {totalQuantity}
      </span>
    </Link>
  );
}
