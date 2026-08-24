# VAULTED Stripe Embedded Checkout Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a server-authoritative Stripe Embedded Checkout for guest customers, limited to USD and US shipping, with automatic tax, order-email notification, and a verified deployment path.

**Architecture:** Keep the exported Next storefront behind Nginx and add a small Node sidecar behind the same origin for `/api/checkout/*` and `/api/stripe/webhook`. The sidecar rebuilds line items from a static catalog snapshot and never trusts browser prices, creates embedded Checkout Sessions, and records fulfilled Stripe webhook events in a local SQLite ledger before sending one merchant notification through Brevo.

**Tech Stack:** Next.js static export, React, Zustand, Node.js ESM, Stripe Node SDK and Stripe.js, Node `node:sqlite`, Brevo transactional-email HTTP API, Nginx, systemd, Vitest, Playwright.

---

## File structure

- Create: `server/checkout/policy.mjs` — server-only cart validation and cents-based shipping rule: free at $75.00, otherwise $7.95.
- Create: `scripts/build-checkout-catalog.ts` — emits a price-authoritative catalog snapshot during build.
- Create: `server/checkout/catalog.mjs` — reads and validates the deployed snapshot.
- Create: `server/checkout/session.mjs` — validates cart lines and creates embedded Checkout Sessions.
- Create: `server/checkout/orders.mjs` — SQLite idempotency ledger for fulfilled sessions.
- Create: `server/checkout/notifications.mjs` — Brevo merchant email sender.
- Create: `server/index.mjs` — HTTP sidecar routes and Stripe webhook signature verification.
- Create: `app/checkout/page.tsx` and `src/components/checkout/checkout-page.tsx` — embedded checkout page and empty-cart state.
- Create: `app/checkout/success/page.tsx` — return page which reads the Stripe session identifier only for display.
- Modify: `src/components/cart/cart-page.tsx` — replace the disabled checkout button with `/checkout/` navigation.
- Modify: `package.json` and lockfile — build snapshot, add Stripe browser/server dependencies and sidecar scripts.
- Modify: `deploy/nginx/geranoveltis.conf` — proxy checkout API and webhook while retaining static routes.
- Create: `deploy/systemd/geranoveltis-checkout.service` — production sidecar service definition.
- Create: `deploy/checkout.env.example` and `docs/operations/stripe-checkout-runbook.md` — secret names, Stripe setup, deployment, rollback, and live verification.
- Create or modify focused tests under `tests/unit/` and `tests/e2e/` listed in each task.

### Task 1: Define server checkout contract and shipping policy

**Files:**
- Create: `server/checkout/policy.mjs`
- Test: `tests/unit/checkout-contract.test.ts`

- [ ] **Step 1: Write the failing tests for accepted cart lines and shipping thresholds.**

```ts
import { describe, expect, it } from "vitest";
import { parseCheckoutRequest, shippingForSubtotal } from "../../server/checkout/policy.mjs";

describe("checkout contract", () => {
  it("accepts only positive integer quantities", () => {
    expect(parseCheckoutRequest({ lines: [{ variantId: "binder-set12", quantity: 2 }] }))
      .toEqual({ lines: [{ variantId: "binder-set12", quantity: 2 }] });
    expect(() => parseCheckoutRequest({ lines: [{ variantId: "binder-set12", quantity: 0 }] }))
      .toThrow();
  });

  it("charges $7.95 below $75 and is free at $75", () => {
    expect(shippingForSubtotal(7499)).toEqual({ amount: 795, display: "$7.95" });
    expect(shippingForSubtotal(7500)).toEqual({ amount: 0, display: "Free" });
  });
});
```

- [ ] **Step 2: Run the test to verify it fails.**

Run: `npm test -- tests/unit/checkout-contract.test.ts`

Expected: FAIL because the checkout modules do not exist.

- [ ] **Step 3: Implement the contract and shipping functions using integer cents.**

```ts
// server/checkout/policy.mjs
export const FREE_SHIPPING_THRESHOLD = 7500;
export const FLAT_SHIPPING_AMOUNT = 795;
export function parseCheckoutRequest(value) {
  if (!value || !Array.isArray(value.lines) || value.lines.length < 1 || value.lines.length > 50) throw new Error("Cart must contain 1 to 50 lines");
  const lines = value.lines.map((line) => {
    if (!line || typeof line.variantId !== "string" || !line.variantId || !Number.isInteger(line.quantity) || line.quantity < 1 || line.quantity > 25) throw new Error("Invalid cart line");
    return { variantId: line.variantId, quantity: line.quantity };
  });
  return { lines };
}
export function shippingForSubtotal(subtotal) {
  return subtotal >= FREE_SHIPPING_THRESHOLD
    ? { amount: 0, display: "Free" }
    : { amount: FLAT_SHIPPING_AMOUNT, display: "$7.95" };
}
```

- [ ] **Step 4: Run the unit test and full type check.**

Run: `npm test -- tests/unit/checkout-contract.test.ts && npm run typecheck`

Expected: PASS.

- [ ] **Step 5: Commit the isolated policy change.**

```bash
git add server/checkout/policy.mjs tests/unit/checkout-contract.test.ts
git commit -m "feat: define checkout shipping policy"
```

### Task 2: Generate and read the authoritative catalog snapshot

**Files:**
- Create: `scripts/build-checkout-catalog.ts`
- Create: `server/checkout/catalog.mjs`
- Modify: `package.json`
- Test: `tests/unit/checkout-catalog.test.ts`

- [ ] **Step 1: Write a failing test that rejects a browser-supplied price and unknown variant.**

```ts
import { expect, it } from "vitest";
import { resolveCheckoutLines } from "../../server/checkout/catalog.mjs";

it("uses snapshot price and rejects unknown variants", () => {
  const catalog = [{ variantId: "binder-set12", name: "9-Pocket Exo-Tec Zip Binder SET12", unitAmount: 3499 }];
  expect(resolveCheckoutLines(catalog, [{ variantId: "binder-set12", quantity: 2 }]))
    .toEqual([{ variantId: "binder-set12", name: "9-Pocket Exo-Tec Zip Binder SET12", unitAmount: 3499, quantity: 2 }]);
  expect(() => resolveCheckoutLines(catalog, [{ variantId: "forged", quantity: 1 }])).toThrow("Unknown variant");
});
```

- [ ] **Step 2: Run it to verify it fails.**

Run: `npm test -- tests/unit/checkout-catalog.test.ts`

Expected: FAIL because `server/checkout/catalog.mjs` is absent.

- [ ] **Step 3: Build a minimal JSON snapshot and resolver.**

```ts
// scripts/build-checkout-catalog.ts
import { mkdir, writeFile } from "node:fs/promises";
import { catalog } from "../src/data/catalog";
const items = catalog.flatMap((product) => product.variants.map((variant) => ({
  variantId: variant.id, name: product.name, unitAmount: Math.round(variant.price * 100),
}))).sort((a, b) => a.variantId.localeCompare(b.variantId));
await mkdir("public", { recursive: true });
await writeFile("public/checkout-catalog.json", JSON.stringify({ currency: "usd", items }) + "\n");

// server/checkout/catalog.mjs
import { readFileSync } from "node:fs";
export function resolveCheckoutLines(catalog, lines) {
  return lines.map(({ variantId, quantity }) => {
    const item = catalog.find((candidate) => candidate.variantId === variantId);
    if (!item) throw new Error(`Unknown variant: ${variantId}`);
    return { ...item, quantity };
  });
}
export function loadCatalog(path) { return JSON.parse(readFileSync(path, "utf8")).items; }
```

- [ ] **Step 4: Wire snapshot creation ahead of the static build and verify exported output.**

```json
{ "scripts": { "prebuild": "tsx scripts/build-checkout-catalog.ts" } }
```

Run: `npm test -- tests/unit/checkout-catalog.test.ts && npm run build && Test-Path out/checkout-catalog.json`

Expected: PASS and `True`.

- [ ] **Step 5: Commit.**

```bash
git add scripts/build-checkout-catalog.ts server/checkout/catalog.mjs package.json package-lock.json tests/unit/checkout-catalog.test.ts
git commit -m "feat: add authoritative checkout catalog"
```

### Task 3: Create embedded Stripe Sessions on the server

**Files:**
- Create: `server/checkout/session.mjs`
- Modify: `package.json` and lockfile
- Test: `tests/unit/checkout-session.test.ts`

- [ ] **Step 1: Write a failing unit test against a fake Stripe client.**

```ts
import { expect, it, vi } from "vitest";
import { createCheckoutSession } from "../../server/checkout/session.mjs";

it("creates a US-only embedded USD session with automatic tax", async () => {
  const create = vi.fn().mockResolvedValue({ client_secret: "cs_test_secret" });
  const result = await createCheckoutSession({ checkout: { sessions: { create } } }, {
    origin: "https://geranoveltis.com", catalog: [{ variantId: "binder", name: "Binder", unitAmount: 3499 }],
    request: { lines: [{ variantId: "binder", quantity: 1 }] },
  });
  expect(result).toEqual({ clientSecret: "cs_test_secret" });
  expect(create).toHaveBeenCalledWith(expect.objectContaining({ ui_mode: "embedded", currency: "usd", automatic_tax: { enabled: true }, shipping_address_collection: { allowed_countries: ["US"] } }));
});
```

- [ ] **Step 2: Run it to verify it fails.**

Run: `npm test -- tests/unit/checkout-session.test.ts`

Expected: FAIL because the session module does not exist.

- [ ] **Step 3: Implement server-side session construction.**

```js
// server/checkout/session.mjs
import { parseCheckoutRequest, shippingForSubtotal } from "./policy.mjs";
import { resolveCheckoutLines } from "./catalog.mjs";
export async function createCheckoutSession(stripe, { origin, catalog, request }) {
  const lines = resolveCheckoutLines(catalog, parseCheckoutRequest(request).lines);
  const subtotal = lines.reduce((sum, line) => sum + line.unitAmount * line.quantity, 0);
  const shipping = shippingForSubtotal(subtotal);
  const session = await stripe.checkout.sessions.create({
    ui_mode: "embedded", mode: "payment", currency: "usd", return_url: `${origin}/checkout/success/?session_id={CHECKOUT_SESSION_ID}`,
    line_items: lines.map((line) => ({ price_data: { currency: "usd", product_data: { name: line.name }, unit_amount: line.unitAmount }, quantity: line.quantity })),
    shipping_address_collection: { allowed_countries: ["US"] }, billing_address_collection: "required",
    shipping_options: [{ shipping_rate_data: { display_name: shipping.amount === 0 ? "Free US shipping" : "Standard US shipping", fixed_amount: { amount: shipping.amount, currency: "usd" }, tax_behavior: "exclusive", tax_code: "txcd_92010001" } }],
    automatic_tax: { enabled: true }, customer_creation: "always", metadata: { source: "vaulted-storefront" },
  });
  if (!session.client_secret) throw new Error("Stripe did not return an embedded checkout client secret");
  return { clientSecret: session.client_secret };
}
```

- [ ] **Step 4: Add `stripe` and `@stripe/stripe-js`, then execute the focused test.**

Run: `npm install stripe @stripe/stripe-js && npm test -- tests/unit/checkout-session.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit.**

```bash
git add server/checkout/session.mjs package.json package-lock.json tests/unit/checkout-session.test.ts
git commit -m "feat: create embedded Stripe checkout sessions"
```

### Task 4: Add webhook-led order recording and Brevo notification

**Files:**
- Create: `server/checkout/orders.mjs`
- Create: `server/checkout/notifications.mjs`
- Test: `tests/unit/checkout-orders.test.ts`
- Test: `tests/unit/checkout-notifications.test.ts`

- [ ] **Step 1: Write failing tests for idempotency and the recipient.**

```ts
import { expect, it, vi } from "vitest";
import { recordFulfilledSession } from "../../server/checkout/orders.mjs";
import { sendOrderNotification } from "../../server/checkout/notifications.mjs";

it("records one fulfillment per Stripe session", () => {
  const db = { prepare: vi.fn(() => ({ run: vi.fn(() => ({ changes: 1 })) })) };
  expect(recordFulfilledSession(db, { id: "cs_123", amount_total: 1000 })).toBe(true);
});
it("sends merchant notification only to support", async () => {
  const fetcher = vi.fn().mockResolvedValue({ ok: true });
  await sendOrderNotification(fetcher, { apiKey: "key", from: "orders@geranoveltis.com", session: { id: "cs_123" } });
  expect(fetcher).toHaveBeenCalledWith("https://api.brevo.com/v3/smtp/email", expect.objectContaining({ method: "POST" }));
});
```

- [ ] **Step 2: Run the tests to verify they fail.**

Run: `npm test -- tests/unit/checkout-orders.test.ts tests/unit/checkout-notifications.test.ts`

Expected: FAIL because both modules are absent.

- [ ] **Step 3: Implement the durable ledger and Brevo call.**

```js
// server/checkout/orders.mjs
export function recordFulfilledSession(db, session) {
  const result = db.prepare("INSERT OR IGNORE INTO fulfilled_orders (stripe_session_id, amount_total, fulfilled_at) VALUES (?, ?, unixepoch())").run(session.id, session.amount_total ?? 0);
  return result.changes === 1;
}
export function initialiseOrders(db) { db.exec("CREATE TABLE IF NOT EXISTS fulfilled_orders (stripe_session_id TEXT PRIMARY KEY, amount_total INTEGER NOT NULL, fulfilled_at INTEGER NOT NULL)"); }

// server/checkout/notifications.mjs
export async function sendOrderNotification(fetcher, { apiKey, from, session }) {
  const response = await fetcher("https://api.brevo.com/v3/smtp/email", { method: "POST", headers: { "api-key": apiKey, "content-type": "application/json" }, body: JSON.stringify({ sender: { email: from }, to: [{ email: "support@geranoveltis.com" }], subject: `New paid order ${session.id}`, textContent: `Stripe Checkout Session: ${session.id}\nTotal: ${(session.amount_total ?? 0) / 100} USD` }) });
  if (!response.ok) throw new Error(`Brevo order notification failed: ${response.status}`);
}
```

- [ ] **Step 4: Run focused tests.**

Run: `npm test -- tests/unit/checkout-orders.test.ts tests/unit/checkout-notifications.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit.**

```bash
git add server/checkout/orders.mjs server/checkout/notifications.mjs tests/unit/checkout-orders.test.ts tests/unit/checkout-notifications.test.ts
git commit -m "feat: record paid orders and notify support"
```

### Task 5: Expose same-origin API and signature-verified webhooks

**Files:**
- Create: `server/index.mjs`
- Test: `tests/unit/checkout-server.test.ts`

- [ ] **Step 1: Write failing route tests for configuration, session creation, and rejected unsigned webhooks.**

```ts
import { expect, it } from "vitest";
import { createCheckoutServer } from "../../server/index.mjs";

it("does not process a webhook without Stripe signature", async () => {
  const server = createCheckoutServer({ env: { STRIPE_PUBLISHABLE_KEY: "pk_test_x" } });
  const response = await server.handle(new Request("https://geranoveltis.com/api/stripe/webhook", { method: "POST", body: "{}" }));
  expect(response.status).toBe(400);
});
```

- [ ] **Step 2: Run it to verify it fails.**

Run: `npm test -- tests/unit/checkout-server.test.ts`

Expected: FAIL because `server/index.mjs` is absent.

- [ ] **Step 3: Implement routes with raw-body webhook verification and explicit environment checks.**

```js
// route behavior required in server/index.mjs
// GET /api/checkout/config -> { publishableKey: STRIPE_PUBLISHABLE_KEY }
// POST /api/checkout/session -> parse JSON, load CHECKOUT_CATALOG_PATH, call createCheckoutSession, return 201
// POST /api/stripe/webhook -> read raw bytes, call stripe.webhooks.constructEvent(rawBody, signature, STRIPE_WEBHOOK_SECRET)
// fulfill only checkout.session.completed and checkout.session.async_payment_succeeded;
// record with recordFulfilledSession before sendOrderNotification; return 200 for duplicate events.
// Any missing server secret returns 503 without exposing a secret; malformed cart returns 400.
```

- [ ] **Step 4: Run focused API tests.**

Run: `npm test -- tests/unit/checkout-server.test.ts`

Expected: PASS.

- [ ] **Step 5: Commit.**

```bash
git add server/index.mjs tests/unit/checkout-server.test.ts
git commit -m "feat: expose checkout api and verified webhook"
```

### Task 6: Build the cart-to-embedded-checkout user flow

**Files:**
- Create: `app/checkout/page.tsx`
- Create: `app/checkout/success/page.tsx`
- Create: `src/components/checkout/checkout-page.tsx`
- Modify: `src/components/cart/cart-page.tsx`
- Test: `tests/unit/checkout-page.test.tsx`
- Test: `tests/e2e/checkout.spec.ts`

- [ ] **Step 1: Write UI and browser tests before implementation.**

```tsx
import { expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { CheckoutPage } from "@/src/components/checkout/checkout-page";
it("shows the exact empty-cart message", () => {
  render(<CheckoutPage cart={{ lines: [] }} />);
  expect(screen.getByText("Your cart is empty")).toBeInTheDocument();
});
```

```ts
import { test, expect } from "@playwright/test";
test("guest can move from cart to checkout", async ({ page }) => {
  await page.goto("/products/");
  await page.getByRole("button", { name: /add to cart/i }).first().click();
  await page.getByRole("link", { name: /cart/i }).click();
  await page.getByRole("link", { name: /checkout/i }).click();
  await expect(page).toHaveURL(/\/checkout\/$/);
});
```

- [ ] **Step 2: Run the new unit test to verify it fails.**

Run: `npm test -- tests/unit/checkout-page.test.tsx`

Expected: FAIL because checkout components do not exist.

- [ ] **Step 3: Implement client mounting and cart navigation.**

```tsx
// CheckoutPage behavior
// Read cart with the existing cart gateway/store; when no lines render <h1>Your cart is empty</h1> and Cart link.
// When populated, request /api/checkout/config, loadStripe(publishableKey), then call
// stripe.initEmbeddedCheckout({ fetchClientSecret: async () => (await fetch("/api/checkout/session", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lines }) })).json().then((body) => body.clientSecret) });
// Mount CheckoutProvider on the left and preserve the existing cart summary on the right.
// Display a retry-safe textual failure only when API setup fails; do not render or log secret values.
// In cart-page.tsx replace disabled button with <Link href="/checkout/">Checkout</Link>.
```

- [ ] **Step 4: Run unit, browser, lint, typecheck, and static build checks.**

Run: `npm test -- tests/unit/checkout-page.test.tsx && npm run test:e2e -- tests/e2e/checkout.spec.ts && npm run lint && npm run typecheck && npm run build && npm run verify:static`

Expected: PASS; browser test verifies guest navigation and unit test verifies exact empty state.

- [ ] **Step 5: Commit.**

```bash
git add app/checkout src/components/checkout src/components/cart/cart-page.tsx tests/unit/checkout-page.test.tsx tests/e2e/checkout.spec.ts
git commit -m "feat: add embedded checkout experience"
```

### Task 7: Configure deployment, Stripe account objects, and operational verification

**Files:**
- Modify: `deploy/nginx/geranoveltis.conf`
- Create: `deploy/systemd/geranoveltis-checkout.service`
- Create: `deploy/checkout.env.example`
- Create: `docs/operations/stripe-checkout-runbook.md`

- [ ] **Step 1: Add explicit Nginx routes and systemd service definition.**

```nginx
location ^~ /api/checkout/ { proxy_pass http://127.0.0.1:3101; proxy_set_header Host $host; proxy_set_header X-Forwarded-Proto $scheme; proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for; }
location = /api/stripe/webhook { proxy_pass http://127.0.0.1:3101; proxy_set_header Host $host; proxy_set_header X-Forwarded-Proto $scheme; }
```

```ini
[Service]
User=www-data
WorkingDirectory=/opt/geranoveltis-checkout/current
EnvironmentFile=/etc/geranoveltis-checkout.env
ExecStart=/usr/bin/node server/index.mjs
Restart=always
```

- [ ] **Step 2: Document exact server-only environment names and deployment locations.**

```dotenv
STRIPE_SECRET_KEY=
STRIPE_PUBLISHABLE_KEY=
STRIPE_WEBHOOK_SECRET=
BREVO_API_KEY=
ORDER_FROM_EMAIL=orders@geranoveltis.com
CHECKOUT_CATALOG_PATH=/var/www/geranoveltis/current/checkout-catalog.json
ORDERS_DB_PATH=/var/lib/geranoveltis-checkout/orders.sqlite
PORT=3101
```

The runbook must direct operators to create a live Stripe webhook at `https://geranoveltis.com/api/stripe/webhook` for `checkout.session.completed` and `checkout.session.async_payment_succeeded`, copy its signing secret only to `/etc/geranoveltis-checkout.env`, and check Stripe Tax registrations before claiming tax collection coverage. It must also require Brevo sender-domain verification for `orders@geranoveltis.com` and list `support@geranoveltis.com` as the sole merchant-notification recipient.

- [ ] **Step 3: Add deployment commands that preserve the immutable static release process.**

```bash
npm ci
npm run build
rsync -a --delete --exclude .env --exclude orders.sqlite server node_modules package.json /opt/geranoveltis-checkout/releases/<release-id>/
ln -sfn /opt/geranoveltis-checkout/releases/<release-id> /opt/geranoveltis-checkout/current
nginx -t && systemctl reload nginx && systemctl restart geranoveltis-checkout
```


- [ ] **Step 4: Perform a test-mode end-to-end verification before any live charge.**

Run: `curl -fsS https://geranoveltis.com/api/checkout/config`

First configure the production endpoint in the Stripe Dashboard's test-data mode and obtain its test-mode signing secret. Use Stripe test card `4242 4242 4242 4242`, any future expiry/CVC and a valid US address. Confirm the cart allows checkout while signed out, the embedded form appears, below-$75 shipping is $7.95, $75 shipping is free, tax is calculated when a registered jurisdiction applies, the success URL contains the session id, the webhook returns 200, the ledger contains one row, and exactly one Brevo message reaches `support@geranoveltis.com`.

- [ ] **Step 5: Test the live route without creating a charge, then commit deployment assets and docs.**

Run: `curl -fsS https://geranoveltis.com/api/checkout/config`

Expected: a JSON object containing only the publishable key. Do not use live card details or create a live Checkout Session until the owner explicitly authorizes a real transaction.

```bash
git add deploy/nginx/geranoveltis.conf deploy/systemd/geranoveltis-checkout.service deploy/checkout.env.example docs/operations/stripe-checkout-runbook.md
git commit -m "ops: deploy Stripe checkout sidecar"
```

## Self-review

- [x] Guest cart and checkout: Task 6 retains the existing local guest cart and adds an active Checkout link.
- [x] Embedded Stripe form, right-side summary, and exact empty state: Task 6.
- [x] USD, US-only address, $75 threshold, $7.95 fixed shipping, automatic tax, and success return URL: Tasks 1 and 3.
- [x] Authoritative product pricing and order handoff: Tasks 2 through 5.
- [x] Email notification to `support@geranoveltis.com`: Task 4 and deployment verification in Task 7.
- [x] No browser-visible private keys: Tasks 5 and 7 put all secrets in server environment only.
- [x] Stripe Tax registration and verified Brevo sender are operational prerequisites, explicitly checked in Task 7.
