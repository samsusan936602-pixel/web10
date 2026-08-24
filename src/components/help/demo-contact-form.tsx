"use client";

import { useState, type FormEvent } from "react";

export function DemoContactForm() {
  const [message, setMessage] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("Thank you. Your message has been submitted.");
    event.currentTarget.reset();
  }

  return (
    <form onSubmit={submit} className="mt-8 grid max-w-2xl gap-5">
      <div>
        <label htmlFor="contact-email" className="text-sm font-bold">Email address</label>
        <input id="contact-email" name="email" type="email" required autoComplete="email" className="mt-2 min-h-12 w-full rounded-xl border border-[var(--archive-line)] bg-white px-4" />
      </div>
      <div>
        <label htmlFor="contact-topic" className="text-sm font-bold">Topic</label>
        <select id="contact-topic" name="topic" className="mt-2 min-h-12 w-full rounded-xl border border-[var(--archive-line)] bg-white px-4">
          <option>Product compatibility</option>
          <option>Catalog information</option>
          <option>Order or delivery</option>
          <option>Return or refund</option>
          <option>Accessibility feedback</option>
          <option>Rights or takedown concern</option>
        </select>
      </div>
      <div>
        <label htmlFor="contact-message" className="text-sm font-bold">Message</label>
        <textarea id="contact-message" name="message" required rows={6} className="mt-2 w-full rounded-xl border border-[var(--archive-line)] bg-white p-4" />
      </div>
      <button className="min-h-12 justify-self-start rounded-full bg-[var(--ultraviolet)] px-6 font-bold text-white">
        Send message
      </button>
      <p aria-live="polite" className="min-h-6 text-sm font-bold text-[var(--success)]">{message}</p>
    </form>
  );
}
