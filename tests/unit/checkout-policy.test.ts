import { describe, expect, it } from "vitest";

import {
  parseCheckoutRequest,
  shippingForSubtotal,
} from "../../server/checkout/policy.mjs";

describe("checkout policy", () => {
  it("accepts a positive integer cart quantity", () => {
    expect(
      parseCheckoutRequest({
        lines: [{ variantId: "binder-set12", quantity: 2 }],
      }),
    ).toEqual({ lines: [{ variantId: "binder-set12", quantity: 2 }] });
  });

  it("rejects a zero cart quantity", () => {
    expect(() =>
      parseCheckoutRequest({
        lines: [{ variantId: "binder-set12", quantity: 0 }],
      }),
    ).toThrow("Invalid cart line");
  });

  it("charges $7.95 below $75 and is free at $75", () => {
    expect(shippingForSubtotal(7499)).toEqual({ amount: 795, display: "$7.95" });
    expect(shippingForSubtotal(7500)).toEqual({ amount: 0, display: "Free" });
  });
});
