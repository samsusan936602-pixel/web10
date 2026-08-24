import { describe, expect, it } from "vitest";
import { policies, policySlugs } from "@/src/legal/policies";

const prohibitedClaims = [
  "30-day",
  "free shipping",
  "123 Main",
  "(555)",
];

describe("policy content", () => {
  it("publishes every required customer policy", () => {
    expect(policySlugs).toEqual([
      "privacy",
      "cookies",
      "terms",
      "shipping",
      "returns",
      "accessibility",
      "warranty-care",
      "intellectual-property",
      "orders-cancellations",
      "payment-security",
    ]);
  });

  it("publishes the confirmed order, delivery, return and refund terms", () => {
    const content = JSON.stringify(policies);

    for (const claim of prohibitedClaims) {
      expect(content).not.toContain(claim);
    }
    expect(content).toContain("1–3 business days");
    expect(content).toContain("3–8 business days");
    expect(content).toContain("7 calendar days");
    expect(content).toContain("5–10 business days");
    expect(content).toContain("damaged, defective or incorrect");
  });

  it("covers privacy, children, state rights, GPC, cancellation and payment security", () => {
    const content = JSON.stringify(policies);

    expect(content).toContain("Categories of information");
    expect(content).toContain("Children’s privacy");
    expect(content).toContain("Global Privacy Control");
    expect(content).toContain("U.S. state privacy rights");
    expect(content).toContain("Order changes and cancellations");
    expect(content).toContain("Payment security");
  });

  it("identifies the approved storefront operator", () => {
    const content = JSON.stringify(policies);

    expect(content).toContain("GERANO VELTIS LLC");
    expect(content).toContain("5440 S 4420 W, Salt Lake City, UT 84118");
    expect(content).toContain("support@geranoveltis.com");
  });
});
