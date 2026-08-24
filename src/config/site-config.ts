import type { ProductCategory } from "@/src/catalog/product-schema";

export const ALLOWED_STOREFRONT_CATEGORIES = [
  "card-protection",
  "graded-storage",
  "binder-systems",
  "comic-protection",
  "coin-stamp-storage",
] as const satisfies readonly ProductCategory[];

type NullableFact = string | null;

export interface SiteConfig {
  mode: "demo" | "production";
  brandName: "VAULTED";
  siteUrl: string;
  market: {
    country: "US";
    currency: "USD";
  };
  policyEffectiveDate: string;
  legalEntity: NullableFact;
  tradeName: NullableFact;
  businessAddress: NullableFact;
  returnAddress: NullableFact;
  supportEmail: NullableFact;
  privacyEmail: NullableFact;
  phone: NullableFact;
  fulfillmentCarriers: readonly string[];
  processingTime: NullableFact;
  deliveryEstimate: NullableFact;
  returnWindow: NullableFact;
  refundTiming: NullableFact;
  warrantyScope: NullableFact;
  taxAndFeeHandling: NullableFact;
}

export const siteConfig: SiteConfig = {
  mode: "demo",
  brandName: "VAULTED",
  siteUrl: "https://geranoveltis.com",
  market: {
    country: "US",
    currency: "USD",
  },
  policyEffectiveDate: "2026-07-22",
  legalEntity: "GERANO VELTIS LLC",
  tradeName: "VAULTED",
  businessAddress: "5440 S 4420 W, Salt Lake City, UT 84118, Salt Lake County",
  returnAddress: null,
  supportEmail: "support@geranoveltis.com",
  privacyEmail: null,
  phone: null,
  fulfillmentCarriers: [],
  processingTime: "1–3 business days",
  deliveryEstimate: "3–8 business days after processing",
  returnWindow: "7 calendar days after delivery",
  refundTiming: "5–10 business days after receipt and inspection",
  warrantyScope: null,
  taxAndFeeHandling: null,
};

function isMissingOrDemo(value: string | readonly string[] | null) {
  if (value === null) return true;
  if (typeof value !== "string") return value.length === 0;

  const normalized = value.trim().toLowerCase();
  return (
    normalized.length === 0 ||
    normalized.includes("demo") ||
    normalized.includes("example.com")
  );
}

export function assertProductionReady(config: SiteConfig): void {
  const productionFacts: ReadonlyArray<
    readonly [label: string, value: string | readonly string[] | null]
  > = [
    ["legal entity", config.legalEntity],
    ["business address", config.businessAddress],
    ["return address", config.returnAddress],
    ["support email", config.supportEmail],
    ["privacy email", config.privacyEmail],
    ["fulfillment carriers", config.fulfillmentCarriers],
    ["processing time", config.processingTime],
    ["delivery estimate", config.deliveryEstimate],
    ["return window", config.returnWindow],
    ["refund timing", config.refundTiming],
    ["warranty scope", config.warrantyScope],
    ["tax and fee handling", config.taxAndFeeHandling],
  ];

  for (const [label, value] of productionFacts) {
    if (isMissingOrDemo(value)) {
      throw new Error(`Production launch requires an approved ${label}.`);
    }
  }

  if (
    !config.siteUrl.startsWith("https://") ||
    config.siteUrl.includes(".example")
  ) {
    throw new Error("Production site URL must be a verified HTTPS origin.");
  }

}
