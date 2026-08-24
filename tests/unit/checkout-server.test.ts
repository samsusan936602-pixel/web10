import { expect, it } from "vitest";

import { createCheckoutServer } from "../../server/index.mjs";

it("returns only the publishable key from checkout configuration", async () => {
  const server = createCheckoutServer({ env: { STRIPE_PUBLISHABLE_KEY: "pk_test_public" } });
  expect(await server.handle({ method: "GET", path: "/api/checkout/config" })).toEqual({
    status: 200,
    body: { publishableKey: "pk_test_public" },
  });
});

it("rejects unsigned Stripe webhook requests", async () => {
  const server = createCheckoutServer({ env: {} });
  expect(await server.handle({ method: "POST", path: "/api/stripe/webhook", rawBody: "{}", headers: {} })).toEqual(
    expect.objectContaining({ status: 400 }),
  );
});
