"use client";
import Link from 'next/link';
import {useEffect} from 'react';
import type {Cart} from '@/src/cart/cart';
import {useCartStore} from '@/src/cart/use-cart-store';
import {Container} from '@/src/components/ui/container';
import {Price} from '@/src/components/ui/price';
import {SecurePayment} from './secure-payment';
export function CheckoutView({cart}:{cart:Cart}){
 if(!cart.lines.length)return <main className="py-20"><Container><h1 className="text-5xl">Your cart is empty</h1><Link href="/collections/all/">Continue shopping</Link></Container></main>;
 const shipping=cart.subtotal.amount>=7500?0:795;
 return <main className="bg-white py-12"><Container><div className="grid gap-10 lg:grid-cols-[1.25fr_0.75fr]"><SecurePayment cart={cart}/><aside className="h-fit rounded-2xl bg-[var(--archive-sage)] p-7"><h2 className="text-3xl">Order summary</h2><ul className="my-6 space-y-3">{cart.lines.map(l=><li key={l.id}>{l.product.title} × {l.quantity} — <Price amount={l.variant.price.amount*l.quantity} currency="USD"/></li>)}</ul><p>Subtotal: <Price amount={cart.subtotal.amount} currency="USD"/></p><p>Shipping: <Price amount={shipping} currency="USD"/></p><p>Tax: $0.00</p><p className="mt-4 font-bold">Total: <Price amount={cart.subtotal.amount+shipping} currency="USD"/></p><Link href="/cart/" className="mt-5 inline-block underline">Edit cart</Link></aside></div></Container></main>;
}
export function CheckoutPage(){const cart=useCartStore(s=>s.cart),load=useCartStore(s=>s.load);useEffect(()=>{void load();},[load]);return <CheckoutView cart={cart}/>;}
