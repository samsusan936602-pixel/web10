"use client";

import { create } from "zustand";
import { createBrowserStorage } from "@/src/lib/browser-storage";
import { DEFAULT_CONSENT, type ConsentState } from "@/src/privacy/consent";
import { createLocalConsentGateway } from "@/src/privacy/local-consent-gateway";

function gateway() {
  return createLocalConsentGateway(
    createBrowserStorage(
      typeof window === "undefined" ? undefined : window.localStorage,
    ),
  );
}

interface ConsentStore {
  consent: ConsentState;
  hydrated: boolean;
  gpc: boolean;
  load(): Promise<void>;
  save(value: ConsentState): Promise<void>;
}

export const useConsentStore = create<ConsentStore>((set) => ({
  consent: DEFAULT_CONSENT,
  hydrated: false,
  gpc: false,
  async load() {
    const activeGateway = gateway();
    set({
      consent: await activeGateway.read(),
      gpc: activeGateway.globalPrivacyControl(),
      hydrated: true,
    });
  },
  async save(value) {
    set({ consent: await gateway().save(value), hydrated: true });
  },
}));
