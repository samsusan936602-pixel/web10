"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useConsentStore } from "@/src/privacy/use-consent-store";

export function ConsentBanner() {
  const consent = useConsentStore((state) => state.consent);
  const hydrated = useConsentStore((state) => state.hydrated);
  const load = useConsentStore((state) => state.load);
  const save = useConsentStore((state) => state.save);

  useEffect(() => {
    if (!hydrated) void load();
  }, [hydrated, load]);

  if (!hydrated || consent.updatedAt) return null;

  const update = (optional: boolean) =>
    save({
      necessary: true,
      analytics: optional,
      marketing: optional,
      saleOrTargetedAds: optional,
      updatedAt: new Date().toISOString(),
    });

  return (
    <aside aria-label="Privacy preferences" className="fixed right-4 bottom-4 left-4 z-40 mx-auto max-w-3xl rounded-2xl border border-[var(--archive-line)] bg-white p-5 shadow-2xl">
      <h2 className="text-2xl">Your privacy choices</h2>
      <p className="mt-2 text-sm leading-6 text-[var(--graphite)]">
        Necessary local storage supports the cart, account session and privacy
        settings. Optional categories are off until you choose otherwise.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => void update(false)} className="rounded-full border border-[var(--archive-line)] px-4 py-2 text-sm font-bold">Reject optional</button>
        <button type="button" onClick={() => void update(true)} className="rounded-full bg-[var(--ultraviolet)] px-4 py-2 text-sm font-bold text-white">Accept optional</button>
        <Link href="/privacy-choices/" className="rounded-full px-4 py-2 text-sm font-bold underline underline-offset-4">Manage choices</Link>
      </div>
    </aside>
  );
}
