"use client";

import Link from "next/link";
import { Container } from "@/src/components/ui/container";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="bg-[var(--paper-white)] py-20">
      <Container>
        <h1 className="text-6xl">We could not load this page</h1>
        <p className="mt-5 max-w-xl leading-7 text-[var(--graphite)]">
          Your cart remains available in this browser. Try again or return to
          the protection catalog.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <button type="button" onClick={reset} className="rounded-full bg-[var(--ultraviolet)] px-6 py-3 font-bold text-white">Try again</button>
          <Link href="/collections/all/" className="rounded-full border border-[var(--archive-line)] px-6 py-3 font-bold">Return to all protection</Link>
        </div>
      </Container>
    </main>
  );
}
