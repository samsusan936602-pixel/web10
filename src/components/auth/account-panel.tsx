"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useAuthStore } from "@/src/auth/use-auth-store";
import { Container } from "@/src/components/ui/container";

export function AccountPanel() {
  const session = useAuthStore((state) => state.session);
  const hydrated = useAuthStore((state) => state.hydrated);
  const load = useAuthStore((state) => state.load);
  const logout = useAuthStore((state) => state.logout);

  useEffect(() => {
    if (!hydrated) void load();
  }, [hydrated, load]);

  if (!hydrated) {
    return <main className="min-h-[50vh] bg-[var(--paper-white)]" aria-busy="true" />;
  }

  if (!session) {
    return (
      <main className="bg-[var(--paper-white)] py-20">
        <Container>
          <h1 className="text-6xl">Account</h1>
          <p className="mt-5 text-[var(--graphite)]">Sign in to view your account.</p>
          <Link href="/login/" className="mt-7 inline-flex rounded-full bg-[var(--ultraviolet)] px-6 py-3 font-bold text-white">Sign in</Link>
        </Container>
      </main>
    );
  }

  return (
    <main className="bg-[var(--paper-white)] py-14 md:py-20">
      <Container>
        <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">Account overview</p>
        <h1 className="mt-4 text-6xl md:text-8xl">Welcome, {session.displayName}</h1>
        <p className="mt-4 text-[var(--graphite)]">{session.email}</p>
        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {[
            ["Orders", "No orders are associated with this account yet."],
            ["Addresses", "No delivery addresses have been saved."],
            ["Wishlist", "No products have been saved to a wishlist."],
            ["Privacy requests", "Use Privacy choices to manage your preferences."],
          ].map(([title, copy]) => (
            <section key={title} className="border-t border-[var(--archive-line)] py-6">
              <h2 className="text-2xl">{title}</h2>
              <p className="mt-3 text-sm leading-6 text-[var(--graphite)]">{copy}</p>
            </section>
          ))}
        </div>
        <button type="button" onClick={() => void logout()} className="mt-10 rounded-full border border-[var(--archive-line)] px-6 py-3 font-bold">
          Sign out
        </button>
      </Container>
    </main>
  );
}
