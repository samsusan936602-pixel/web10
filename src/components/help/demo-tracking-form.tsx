"use client";

import { useState, type FormEvent } from "react";

export function DemoTrackingForm() {
  const [message, setMessage] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("We could not find a matching shipment. Check the details or contact support.");
  }

  return (
    <form onSubmit={submit} className="mt-8 grid max-w-xl gap-5">
      <div>
        <label htmlFor="order-reference" className="text-sm font-bold">Order reference</label>
        <input id="order-reference" name="orderReference" required className="mt-2 min-h-12 w-full rounded-xl border border-[var(--archive-line)] bg-white px-4" />
      </div>
      <div>
        <label htmlFor="tracking-email" className="text-sm font-bold">Email address</label>
        <input id="tracking-email" name="email" type="email" required autoComplete="email" className="mt-2 min-h-12 w-full rounded-xl border border-[var(--archive-line)] bg-white px-4" />
      </div>
      <button className="min-h-12 justify-self-start rounded-full bg-[var(--ultraviolet)] px-6 font-bold text-white">Track shipment</button>
      <p aria-live="polite" className="min-h-6 text-sm font-bold text-[var(--success)]">{message}</p>
    </form>
  );
}
