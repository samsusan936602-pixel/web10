import Link from "next/link";
import { Container } from "@/src/components/ui/container";

export default function CheckoutSuccessPage() {
  return <main className="bg-[var(--paper-white)] py-20"><Container><p className="text-xs font-bold tracking-[0.14em] uppercase">Order received</p><h1 className="mt-3 text-5xl">Thank you for your order.</h1><p className="mt-5 max-w-xl text-[var(--graphite)]">Stripe has confirmed your payment. We will send your order details by email.</p><Link href="/collections/all/" className="mt-8 inline-flex font-bold underline">Continue shopping</Link></Container></main>;
}
