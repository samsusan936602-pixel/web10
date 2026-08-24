"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { loadStripe } from "@stripe/stripe-js";
import type { Cart } from "@/src/cart/cart";
import { useCartStore } from "@/src/cart/use-cart-store";
import { Container } from "@/src/components/ui/container";
import { Price } from "@/src/components/ui/price";

export function CheckoutView({ cart }: { cart: Cart }) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (cart.lines.length === 0 || !mountRef.current) return;
    let disposed = false;
    let checkout: { mount(location: HTMLElement): void; unmount(): void } | null = null;
    const lines = cart.lines.map((line) => ({ variantId: line.variantId, quantity: line.quantity }));

    void (async () => {
      try {
        const config = await fetch("/api/checkout/config", { cache: "no-store" });
        if (!config.ok) throw new Error("Checkout is unavailable. Please try again shortly.");
        const { publishableKey } = (await config.json()) as { publishableKey: string };
        const stripe = await loadStripe(publishableKey);
        if (!stripe) throw new Error("Checkout is unavailable. Please try again shortly.");
        checkout = await stripe.createEmbeddedCheckoutPage({
          fetchClientSecret: async () => {
            const response = await fetch("/api/checkout/session", {
              method: "POST",
              headers: { "content-type": "application/json" },
              body: JSON.stringify({ lines }),
            });
            if (!response.ok) throw new Error("Unable to start checkout.");
            return ((await response.json()) as { clientSecret: string }).clientSecret;
          },
        });
        if (!checkout) return;
        if (disposed) checkout.unmount();
        else checkout.mount(mountRef.current!);
      } catch (cause) {
        if (!disposed) setError(cause instanceof Error ? cause.message : "Checkout is unavailable.");
      }
    })();

    return () => { disposed = true; checkout?.unmount(); };
  }, [cart.lines]);

  if (cart.lines.length === 0) {
    return <main className="bg-[var(--paper-white)] py-20"><Container><h1 className="text-5xl">Your cart is empty</h1><Link href="/collections/all/" className="mt-7 inline-flex font-bold underline">Continue shopping</Link></Container></main>;
  }

  return <main className="bg-[var(--paper-white)] py-10 md:py-16"><Container><div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr]"><section><p className="text-xs font-bold tracking-[0.14em] uppercase">Secure checkout</p><h1 className="mt-3 text-5xl">Complete your order</h1>{error ? <p role="alert" className="mt-6 text-sm text-red-700">{error}</p> : <div ref={mountRef} className="mt-7 min-h-96" />}</section><aside className="h-fit rounded-[1.5rem] bg-[var(--archive-sage)] p-7"><h2 className="text-3xl">Order summary</h2><ul className="mt-6 space-y-3">{cart.lines.map((line) => <li key={line.id} className="flex justify-between gap-4 text-sm"><span>{line.product.title} × {line.quantity}</span><Price amount={line.variant.price.amount * line.quantity} currency="USD" /></li>)}</ul><div className="mt-6 flex justify-between border-t border-[var(--ink)]/15 pt-5 font-bold"><span>Subtotal</span><Price amount={cart.subtotal.amount} currency="USD" /></div><p className="mt-5 text-sm leading-6 text-[var(--graphite)]">US shipping is free at $75; otherwise $7.95. Tax is calculated securely by Stripe.</p></aside></div></Container></main>;
}

export function CheckoutPage() {
  const cart = useCartStore((state) => state.cart);
  const load = useCartStore((state) => state.load);
  useEffect(() => { void load(); }, [load]);
  return <CheckoutView cart={cart} />;
}
