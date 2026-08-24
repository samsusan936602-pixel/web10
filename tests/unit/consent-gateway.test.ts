import { describe, expect, it } from "vitest";
import { createLocalConsentGateway } from "@/src/privacy/local-consent-gateway";
import { createBrowserStorage } from "@/src/lib/browser-storage";

describe("privacy consent", () => {
  it("defaults every optional category off", async () => {
    const gateway = createLocalConsentGateway(createBrowserStorage(), () => false);

    expect(await gateway.read()).toMatchObject({
      necessary: true,
      analytics: false,
      marketing: false,
      saleOrTargetedAds: false,
    });
  });

  it("forces marketing and sale or targeted advertising off under GPC", async () => {
    const gateway = createLocalConsentGateway(createBrowserStorage(), () => true);

    const saved = await gateway.save({
      necessary: true,
      analytics: true,
      marketing: true,
      saleOrTargetedAds: true,
      updatedAt: "2026-07-17T00:00:00.000Z",
    });

    expect(saved).toMatchObject({
      necessary: true,
      analytics: true,
      marketing: false,
      saleOrTargetedAds: false,
    });
    expect(gateway.globalPrivacyControl()).toBe(true);
  });
});
