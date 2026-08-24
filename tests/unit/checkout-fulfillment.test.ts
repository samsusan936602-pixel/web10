import { expect, it, vi } from "vitest";

import { recordFulfilledSession } from "../../server/checkout/orders.mjs";
import { sendOrderNotification } from "../../server/checkout/notifications.mjs";

it("uses a Stripe session id as the idempotency key", () => {
  const run = vi.fn(() => ({ changes: 1 }));
  const db = { prepare: vi.fn(() => ({ run })) };
  expect(recordFulfilledSession(db, { id: "cs_123", amount_total: 1000 })).toBe(true);
  expect(run).toHaveBeenCalledWith("cs_123", 1000);
});

it("sends paid-order notifications only to support", async () => {
  const fetcher = vi.fn().mockResolvedValue({ ok: true, status: 201 });
  await sendOrderNotification(fetcher, {
    apiKey: "test-key",
    from: "orders@geranoveltis.com",
    session: { id: "cs_123", amount_total: 1000 },
  });
  const [, options] = fetcher.mock.calls[0];
  expect(JSON.parse(options.body).to).toEqual([{ email: "support@geranoveltis.com" }]);
});
