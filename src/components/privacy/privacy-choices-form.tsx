"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useConsentStore } from "@/src/privacy/use-consent-store";

export function PrivacyChoicesForm() {
  const { consent, hydrated, gpc, load, save } = useConsentStore();
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!hydrated) void load();
  }, [hydrated, load]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    await save({
      necessary: true,
      analytics: data.get("analytics") === "on",
      marketing: data.get("marketing") === "on",
      saleOrTargetedAds: data.get("saleOrTargetedAds") === "on",
      updatedAt: new Date().toISOString(),
    });
    setMessage("Your local privacy choices were saved.");
  }

  return (
    <form onSubmit={submit} className="mt-10 max-w-2xl border-t border-[var(--archive-line)]">
      {gpc ? (
        <p className="mt-6 rounded-xl bg-[var(--archive-sage)] p-4 text-sm font-bold">
          Global Privacy Control detected. Marketing and sale or targeted advertising stay off.
        </p>
      ) : null}
      {[
        ["necessary", "Necessary storage", "Cart, account session and privacy settings.", true, true],
        ["analytics", "Analytics", "Optional measurement technologies.", consent.analytics, false],
        ["marketing", "Marketing", "Optional marketing technologies.", consent.marketing, gpc],
        ["saleOrTargetedAds", "Sale or targeted advertising", "Optional cross-context advertising preference.", consent.saleOrTargetedAds, gpc],
      ].map(([name, label, copy, checked, disabled]) => (
        <label key={String(name)} className="flex gap-4 border-b border-[var(--archive-line)] py-6">
          <input
            type="checkbox"
            name={String(name)}
            defaultChecked={Boolean(checked)}
            disabled={Boolean(disabled)}
            className="mt-1 size-5"
          />
          <span>
            <strong>{label}</strong>
            <span className="mt-1 block text-sm text-[var(--graphite)]">{copy}</span>
          </span>
        </label>
      ))}
      <button className="mt-6 min-h-12 rounded-full bg-[var(--ultraviolet)] px-6 font-bold text-white">Save choices</button>
      <p aria-live="polite" className="mt-4 min-h-6 text-sm font-bold text-[var(--success)]">{message}</p>
    </form>
  );
}
