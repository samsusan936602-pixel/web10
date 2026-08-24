import { expect, it, vi } from "vitest";

import { createCheckoutSession } from "../../server/checkout/session.mjs";

it("creates a USD embedded session with automatic tax and US shipping", async () => {
  const create = vi.fn().mockResolvedValue({ client_secret: "cs_test_secret" });

  await expect(
    createCheckoutSession(
      { checkout: { sessions: { create } } },
      {
        origin: "https://geranoveltis.com",
        catalog: [{ variantId: "binder", name: "Binder", unitAmount: 3499, maxQuantity: 4 }],
        request: { lines: [{ variantId: "binder", quantity: 1 }] },
      },
    ),
  ).resolves.toEqual({ clientSecret: "cs_test_secret" });

  expect(create).toHaveBeenCalledWith(
    expect.objectContaining({
      ui_mode: "embedded_page",
      mode: "payment",
      currency: "usd",
      automatic_tax: { enabled: true },
      shipping_address_collection: { allowed_countries: ["US"] },
    }),
  );
});
