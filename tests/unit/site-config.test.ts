import { describe, expect, it } from "vitest";
import { catalog } from "@/src/data/catalog";
import {
  ALLOWED_STOREFRONT_CATEGORIES,
  assertProductionReady,
  siteConfig,
} from "@/src/config/site-config";

describe("site configuration", () => {
  it("uses the confirmed US and USD demo market", () => {
    expect(siteConfig.market).toEqual({ country: "US", currency: "USD" });
    expect(siteConfig.mode).toBe("demo");
  });

  it("uses the verified production domain for canonical URLs", () => {
    expect(siteConfig.siteUrl).toBe("https://geranoveltis.com");
  });

  it("stores the approved public business identity", () => {
    expect(siteConfig.legalEntity).toBe("GERANO VELTIS LLC");
    expect(siteConfig.tradeName).toBe("VAULTED");
    expect(siteConfig.businessAddress).toBe(
      "5440 S 4420 W, Salt Lake City, UT 84118, Salt Lake County",
    );
    expect(siteConfig.supportEmail).toBe("support@geranoveltis.com");
  });

  it("fails closed when required production facts are missing", () => {
    expect(() => assertProductionReady(siteConfig)).toThrow(/return address/i);
  });

  it("accepts a complete production configuration with carrier arrays", () => {
    expect(() =>
      assertProductionReady({
        ...siteConfig,
        mode: "production",
        siteUrl: "https://vaulted-store.test",
        legalEntity: "Vaulted Store LLC",
        tradeName: "VAULTED",
        businessAddress: "Verified business address",
        returnAddress: "Verified return address",
        supportEmail: "support@vaulted-store.test",
        privacyEmail: "privacy@vaulted-store.test",
        phone: "Verified support phone",
        fulfillmentCarriers: ["Verified carrier"],
        processingTime: "Approved processing time",
        deliveryEstimate: "Approved delivery estimate",
        returnWindow: "Approved return window",
        refundTiming: "Approved refund timing",
        warrantyScope: "Approved warranty scope",
        taxAndFeeHandling: "Approved tax and fee handling",
      }),
    ).not.toThrow();
  });

  it("keeps the published storefront inside its approved data boundary", () => {
    expect(catalog).toHaveLength(117);
    expect(new Set(catalog.map((product) => product.category))).toEqual(
      new Set(ALLOWED_STOREFRONT_CATEGORIES),
    );
    expect(
      catalog.every((product) => product.rightsStatus === "licensed-import"),
    ).toBe(true);
  });
});
