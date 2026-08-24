"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import type { Cart } from "@/src/cart/cart";
import { useCartStore } from "@/src/cart/use-cart-store";
import { Container } from "@/src/components/ui/container";
import { Price } from "@/src/components/ui/price";

export function CartView({
  cart,
  onUpdate,
  onRemove,
  onClear,
}: {
  cart: Cart;
  onUpdate(lineId: string, quantity: number): void;
  onRemove(lineId: string): void;
  onClear(): void;
}) {
  if (cart.lines.length === 0) {
    return (
      <main className="bg-[var(--paper-white)] py-20 md:py-28">
        <Container>
          <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">Cart</p>
          <h1 className="mt-4 max-w-3xl text-6xl leading-[0.95] tracking-[-0.045em] md:text-8xl">
            Your cart is ready when you are.
          </h1>
          <p className="mt-6 max-w-xl leading-7 text-[var(--graphite)]">
            Add protection supplies from any product page, then review
            quantities, delivery charges and taxes before checkout.
          </p>
          <Link
            href="/collections/all/"
            className="mt-8 inline-flex min-h-12 items-center rounded-full bg-[var(--ultraviolet)] px-6 font-bold text-white"
          >
            Shop protection
          </Link>
        </Container>
      </main>
    );
  }

  return (
    <main className="bg-[var(--paper-white)] py-14 md:py-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-5 border-b border-[var(--archive-line)] pb-8">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">Cart</p>
            <h1 className="mt-3 text-6xl tracking-[-0.045em] md:text-8xl">Review your protection</h1>
          </div>
          <button type="button" onClick={onClear} className="text-sm font-bold underline underline-offset-4">
            Clear cart
          </button>
        </div>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.25fr_0.75fr]">
          <ul className="divide-y divide-[var(--archive-line)] border-y border-[var(--archive-line)]">
            {cart.lines.map((line) => {
              const media = line.product.media[0];
              return (
                <li key={line.id} className="grid grid-cols-[96px_1fr] gap-5 py-6 sm:grid-cols-[128px_1fr_auto]">
                  <Image src={media.src} alt={media.alt} width={media.width} height={media.height} className="aspect-square w-full rounded-xl object-cover" />
                  <div>
                    <Link href={`/products/${line.product.handle}/`} className="font-bold">{line.product.title}</Link>
                    <p className="mt-2 text-sm text-[var(--graphite)]">{line.product.sourceMetadata.source}</p>
                    <label className="mt-4 block text-xs font-bold" htmlFor={`quantity-${line.id}`}>Quantity</label>
                    <input
                      id={`quantity-${line.id}`}
                      type="number"
                      min={1}
                      max={line.variant.availableQuantity}
                      value={line.quantity}
                      onChange={(event) => onUpdate(line.id, Number(event.target.value))}
                      className="mt-2 w-20 rounded-lg border border-[var(--archive-line)] px-3 py-2"
                    />
                    <button type="button" onClick={() => onRemove(line.id)} className="ml-4 text-xs font-bold underline underline-offset-4">Remove</button>
                  </div>
                  <p className="font-bold sm:text-right">
                    <Price amount={line.variant.price.amount * line.quantity} currency="USD" />
                  </p>
                </li>
              );
            })}
          </ul>
          <aside className="h-fit rounded-[1.5rem] bg-[var(--archive-sage)] p-7">
            <h2 className="text-3xl">Cart summary</h2>
            <div className="mt-6 flex justify-between border-t border-[var(--ink)]/15 pt-5 font-bold">
              <span>Subtotal</span>
              <Price amount={cart.subtotal.amount} currency="USD" />
            </div>
            <p className="mt-5 text-sm leading-6 text-[var(--graphite)]">
              Shipping, tax and other required fees are calculated and shown
              before the order is submitted.
            </p>
            <Link href="/checkout/" className="mt-6 flex min-h-12 w-full items-center justify-center rounded-full bg-[var(--ink)] px-5 font-bold text-white">
              Checkout
            </Link>
          </aside>
        </div>
      </Container>
    </main>
  );
}

export function CartPage() {
  const cart = useCartStore((state) => state.cart);
  const load = useCartStore((state) => state.load);
  const update = useCartStore((state) => state.update);
  const remove = useCartStore((state) => state.remove);
  const clear = useCartStore((state) => state.clear);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <CartView
      cart={cart}
      onUpdate={(lineId, quantity) => void update(lineId, quantity)}
      onRemove={(lineId) => void remove(lineId)}
      onClear={() => void clear()}
    />
  );
}
