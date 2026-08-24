import { expect, it } from "vitest";

import { resolveCheckoutLines } from "../../server/checkout/catalog.mjs";

it("uses the catalog price and rejects unknown variants", () => {
  const catalog = [
    { variantId: "binder", name: "Binder", unitAmount: 3499, maxQuantity: 4 },
  ];

  expect(resolveCheckoutLines(catalog, [{ variantId: "binder", quantity: 2 }])).toEqual([
    { variantId: "binder", name: "Binder", unitAmount: 3499, maxQuantity: 4, quantity: 2 },
  ]);
  expect(() => resolveCheckoutLines(catalog, [{ variantId: "forged", quantity: 1 }])).toThrow(
    "Unknown variant",
  );
});
