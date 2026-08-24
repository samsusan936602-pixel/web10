"use client";

import { useEffect } from "react";
import { useCartStore } from "@/src/cart/use-cart-store";

export function AddToCartButton({
  variantId,
  disabled,
}: {
  variantId: string;
  disabled?: boolean;
}) {
  const add = useCartStore((state) => state.add);
  const load = useCartStore((state) => state.load);
  const hydrated = useCartStore((state) => state.hydrated);
  const message = useCartStore((state) => state.message);

  useEffect(() => {
    if (!hydrated) void load();
  }, [hydrated, load]);

  return (
    <div className="mt-8">
      <button
        type="button"
        disabled={disabled}
        onClick={() => void add(variantId)}
        className="min-h-13 w-full rounded-full bg-[var(--ultraviolet)] px-7 py-3 font-bold text-white disabled:cursor-not-allowed disabled:bg-[var(--archive-line)] disabled:text-[var(--graphite)]"
      >
        {disabled ? "Currently unavailable" : "Add to cart"}
      </button>
      <p aria-live="polite" className="mt-3 min-h-5 text-sm font-semibold text-[var(--success)]">
        {message}
      </p>
    </div>
  );
}
