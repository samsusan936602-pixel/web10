import Link from 'next/link';
export default function Page(){return <main className="mx-auto max-w-3xl px-5 py-20"><h1 className="text-5xl">Payment status</h1><p className="my-6">A return to this page does not confirm payment. Check the verified order status on your checkout page or contact support before submitting another payment.</p><Link href="/checkout/">Return to checkout</Link></main>;}
