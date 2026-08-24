import type { ConsentGateway } from "@/src/domain/contracts";
import type { BrowserStorage } from "@/src/lib/browser-storage";
import { DEFAULT_CONSENT, type ConsentState } from "@/src/privacy/consent";

const CONSENT_KEY = "vaulted:consent:v1";

export function createLocalConsentGateway(
  storage: BrowserStorage,
  hasGpc = () =>
    typeof navigator !== "undefined" &&
    navigator.globalPrivacyControl === true,
): ConsentGateway<ConsentState> {
  function enforce(value: ConsentState): ConsentState {
    return hasGpc()
      ? { ...value, marketing: false, saleOrTargetedAds: false }
      : value;
  }

  return {
    async read() {
      return enforce(storage.get<ConsentState>(CONSENT_KEY) ?? DEFAULT_CONSENT);
    },
    async save(value) {
      const next = enforce(value);
      storage.set(CONSENT_KEY, next);
      return next;
    },
    globalPrivacyControl: hasGpc,
  };
}
