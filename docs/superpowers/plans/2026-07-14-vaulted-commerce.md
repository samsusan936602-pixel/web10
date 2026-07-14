# VAULTED Commerce UX Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a persistent local cart, demo authentication and account flows, and a transparent three-step demo checkout without creating real accounts, charges or orders.

**Architecture:** Local gateways implement the foundation contracts. The cart persists only variant IDs and quantities; demo auth uses tab-scoped `sessionStorage`; checkout contact and address data remains in Zustand memory and is discarded on refresh or submission. Zod schemas validate every form and checkout transition.

**Tech Stack:** React client components, Zustand, Zod, Testing Library, Vitest and Playwright.

## Global Constraints

- Foundation and catalog plans must be complete.
- Store money as integer cents; derive cart totals from canonical variants rather than persisted client totals.
- Persist no password, payment number, security code or complete billing data.
- Every auth and checkout screen displays `Demo only — no account, charge, or order will be created.`
- Do not preselect paid insurance, subscriptions or add-ons.
- Shipping, tax and government fees that cannot be calculated remain labeled `Not calculated in demo`.

---

## File Map

- `src/cart/*`: cart types, local gateway and Zustand store.
- `src/components/cart/*`: badge, drawer, lines, summary and empty state.
- `src/auth/*` and `app/(account)/*`: demo session and forms.
- `src/checkout/*` and `app/checkout/*`: schemas, draft, gateway, step UI and receipt.
- `tests/unit/*` and `tests/e2e/commerce.spec.ts`: behavior and browser journey.

### Task 1: Implement the local cart domain and gateway

**Files:**
- Create: `src/cart/cart.ts`
- Create: `src/cart/local-cart-gateway.ts`
- Create: `tests/unit/local-cart-gateway.test.ts`

**Interfaces:**
- Produces: `Cart`, `CartLine`, `EMPTY_CART`, `createLocalCartGateway` implementing `CartGateway<Cart>`.

- [ ] **Step 1: Write failing cart math and persistence tests**

```ts
import { createBrowserStorage } from "@/src/lib/browser-storage";
import { createLocalCartGateway } from "@/src/cart/local-cart-gateway";

it("merges identical variants and calculates subtotal from catalog prices", async () => {
  const gateway = createLocalCartGateway(createBrowserStorage());
  await gateway.add("variant-01", 1);
  const cart = await gateway.add("variant-01", 2);
  expect(cart.lines).toHaveLength(1);
  expect(cart.lines[0].quantity).toBe(3);
  expect(cart.subtotal.amount).toBe(2997);
});

it("ignores a tampered persisted price", async () => {
  const storage = createBrowserStorage();
  storage.set("vaulted.cart.v1", { lines: [{ variantId: "variant-01", quantity: 1, priceSnapshot: 1 }] });
  const cart = await createLocalCartGateway(storage).read();
  expect(cart.subtotal.amount).toBe(999);
  expect(cart.notices).toContain("ClearShield Standard Sleeves price updated to $9.99.");
});
```

Run: `npm test -- tests/unit/local-cart-gateway.test.ts`
Expected: FAIL because the gateway does not exist.

- [ ] **Step 2: Define cart types**

```ts
import type { Money } from "@/src/domain/contracts";

export type CartLine = {
  id: string;
  variantId: string;
  productId: string;
  handle: string;
  title: string;
  variantTitle: string;
  sku: string;
  image: string;
  unitPrice: Money;
  quantity: number;
};
export type Cart = { lines: CartLine[]; subtotal: Money; totalQuantity: number; notices: string[] };
export const EMPTY_CART: Cart = { lines: [], subtotal: { amount: 0, currency: "USD" }, totalQuantity: 0, notices: [] };
```

- [ ] **Step 3: Implement the catalog-backed local gateway**

```ts
import { catalog as products } from "@/src/data/catalog";
import type { BrowserStorage } from "@/src/lib/browser-storage";
import type { CartGateway } from "@/src/domain/contracts";
import { EMPTY_CART, type Cart, type CartLine } from "./cart";

const key = "vaulted.cart.v1";
type StoredCart = { lines: Array<{ variantId: string; quantity: number; priceSnapshot: number }> };
const summarize = (lines: CartLine[], notices: string[] = []): Cart => ({
  lines,
  subtotal: { amount: lines.reduce((sum, line) => sum + line.unitPrice.amount * line.quantity, 0), currency: "USD" },
  totalQuantity: lines.reduce((sum, line) => sum + line.quantity, 0),
  notices,
});

export function createLocalCartGateway(storage: BrowserStorage): CartGateway<Cart> {
  const resolveLine = (variantId: string, quantity: number): CartLine | null => {
    const product = products.find((item) => item.variants.some((variant) => variant.id === variantId));
    const variant = product?.variants.find((item) => item.id === variantId);
    if (!product || !variant || variant.inventoryStatus === "out-of-stock" || variant.availableQuantity < 1) return null;
    const safeQuantity = Number.isFinite(quantity) ? Math.trunc(quantity) : 1;
    return {
      id: "line-" + variantId,
      variantId,
      productId: product.id,
      handle: product.handle,
      title: product.title,
      variantTitle: variant.title,
      sku: variant.sku,
      image: product.media[0].src,
      unitPrice: variant.price,
      quantity: Math.min(Math.max(1, safeQuantity), variant.availableQuantity),
    };
  };
  const read = async () => {
    const notices: string[] = [];
    const lines = (storage.get<StoredCart>(key)?.lines ?? []).flatMap((stored) => {
      const line = resolveLine(stored.variantId, stored.quantity);
      if (!line) { notices.push(`Variant ${stored.variantId} is no longer available and was removed.`); return []; }
      if (stored.priceSnapshot !== line.unitPrice.amount) notices.push(`${line.title} price updated to ${(line.unitPrice.amount / 100).toLocaleString("en-US", { style: "currency", currency: "USD" })}.`);
      if (line.quantity !== stored.quantity) notices.push(`${line.title} quantity was adjusted to ${line.quantity}.`);
      return [line];
    });
    return summarize(lines, notices);
  };
  const write = (lines: CartLine[]) => {
    storage.set<StoredCart>(key, { lines: lines.map(({ variantId, quantity, unitPrice }) => ({ variantId, quantity, priceSnapshot: unitPrice.amount })) });
    return summarize(lines);
  };
  return {
    read,
    async add(variantId, quantity) {
      if (!Number.isInteger(quantity) || quantity < 1) throw new Error("Quantity must be a positive integer");
      const requested = resolveLine(variantId, quantity);
      if (!requested) throw new Error("Variant is unavailable");
      const cart = await read();
      const existing = cart.lines.find((line) => line.variantId === variantId);
      const lines = existing
        ? cart.lines.map((line) => line.variantId === variantId ? resolveLine(variantId, line.quantity + quantity)! : line)
        : [...cart.lines, requested];
      return write(lines);
    },
    async update(lineId, quantity) {
      const cart = await read();
      const lines = quantity <= 0
        ? cart.lines.filter((line) => line.id !== lineId)
        : cart.lines.map((line) => line.id === lineId ? resolveLine(line.variantId, quantity)! : line);
      return write(lines);
    },
    async remove(lineId) { const cart = await read(); return write(cart.lines.filter((line) => line.id !== lineId)); },
    async clear() { storage.remove(key); return EMPTY_CART; },
  };
}
```

Run: `npm test -- tests/unit/local-cart-gateway.test.ts`
Expected: PASS.

- [ ] **Step 4: Commit**

```powershell
git add src/cart tests/unit/local-cart-gateway.test.ts
git commit -m "feat: add local cart gateway"
```

### Task 2: Add the cart store, purchase integration and cart UI

**Files:**
- Create: `src/cart/cart-store.ts`
- Create: `src/components/cart/cart-badge.tsx`
- Create: `src/components/cart/cart-line-item.tsx`
- Create: `src/components/cart/cart-summary.tsx`
- Create: `src/components/cart/cart-drawer.tsx`
- Create: `src/components/cart/cart-hydrator.tsx`
- Create: `app/cart/page.tsx`
- Modify: `src/components/catalog/product-purchase-panel.tsx`
- Modify: `src/components/layout/site-header.tsx`
- Modify: `app/layout.tsx`
- Test: `tests/unit/cart-ui.test.tsx`

**Interfaces:**
- Produces: `useCartStore` with `hydrate`, `add`, `update`, `remove` and `clear`.

- [ ] **Step 1: Write the failing purchase test**

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProductPurchasePanel } from "@/src/components/catalog/product-purchase-panel";
import { catalogSchema } from "@/src/catalog/product-schema";
import catalog from "@/src/data/catalog.generated.json";

it("adds the selected variant and announces success", async () => {
  render(<ProductPurchasePanel product={catalogSchema.parse(catalog)[0]} />);
  await userEvent.click(screen.getByRole("button", { name: /add to cart/i }));
  expect(await screen.findByRole("status")).toHaveTextContent(/added to cart/i);
});
```

Run: `npm test -- tests/unit/cart-ui.test.tsx`
Expected: FAIL because the button is disabled.

- [ ] **Step 2: Implement the Zustand store**

```ts
"use client";
import { create } from "zustand";
import { createBrowserStorage } from "@/src/lib/browser-storage";
import { createLocalCartGateway } from "./local-cart-gateway";
import { EMPTY_CART, type Cart } from "./cart";

const storage = createBrowserStorage(typeof window === "undefined" ? undefined : window.localStorage);
const gateway = createLocalCartGateway(storage);
type State = Cart & {
  hydrated: boolean;
  persistent: boolean;
  noticesAcknowledged: boolean;
  hydrate(): Promise<void>;
  add(variantId: string, quantity: number): Promise<void>;
  update(lineId: string, quantity: number): Promise<void>;
  remove(lineId: string): Promise<void>;
  clear(): Promise<void>;
  acknowledgeNotices(): Promise<void>;
};
export const useCartStore = create<State>((set, get) => ({
  ...EMPTY_CART,
  hydrated: false,
  persistent: storage.isPersistent(),
  noticesAcknowledged: true,
  async hydrate() { const cart = await gateway.read(); set({ ...cart, hydrated: true, persistent: storage.isPersistent(), noticesAcknowledged: cart.notices.length === 0 }); },
  async add(variantId, quantity) { const cart = await gateway.add(variantId, quantity); set({ ...cart, persistent: storage.isPersistent(), noticesAcknowledged: cart.notices.length === 0 }); },
  async update(lineId, quantity) { const cart = await gateway.update(lineId, quantity); set({ ...cart, persistent: storage.isPersistent(), noticesAcknowledged: cart.notices.length === 0 }); },
  async remove(lineId) { const cart = await gateway.remove(lineId); set({ ...cart, persistent: storage.isPersistent(), noticesAcknowledged: cart.notices.length === 0 }); },
  async clear() { set({ ...(await gateway.clear()), persistent: storage.isPersistent(), noticesAcknowledged: true }); },
  async acknowledgeNotices() { const state = get(); const cart = state.lines.length ? await gateway.update(state.lines[0].id, state.lines[0].quantity) : await gateway.clear(); set({ ...cart, noticesAcknowledged: true, persistent: storage.isPersistent() }); },
}));
```

- [ ] **Step 3: Enable purchase and build cart surfaces**

Replace the disabled button in `ProductPurchasePanel` with:

```tsx
const add = useCartStore((state) => state.add);
const [message, setMessage] = useState("");
<Button onClick={async () => { await add(variant.id, 1); setMessage(variant.title + " added to cart."); }}>Add to cart</Button>
{message && <p role="status">{message}</p>}
```

Implement `CartHydrator` as a client component that calls `hydrate()` once in an effect and renders nothing; mount it once in `app/layout.tsx` before the site header. Implement `CartLineItem` with labeled quantity input, remove button and line total; `CartSummary` with subtotal plus `Shipping, taxes and government fees: Not calculated in demo`; and `CartDrawer` as a focus-managed dialog. Render the same line and summary components in `app/cart/page.tsx`. The empty state links to `/collections/all/` without shame language. When `persistent` is false, show `Cart changes work for this tab but could not be saved in this browser.` as a status message. Render `notices` in an alert and require `Accept cart updates` through `acknowledgeNotices` before enabling the checkout link; never silently accept a changed price, quantity or unavailable variant. Replace the header's hard-coded zero with `CartBadge` from `useCartStore.totalQuantity`.

Run: `npm test -- tests/unit/cart-ui.test.tsx && npm run typecheck`
Expected: PASS; no password or payment field is persisted.

- [ ] **Step 4: Commit**

```powershell
git add src/cart/cart-store.ts src/components/cart app/cart app/layout.tsx src/components/catalog/product-purchase-panel.tsx src/components/layout/site-header.tsx tests/unit/cart-ui.test.tsx
git commit -m "feat: add persistent demo cart"
```

### Task 3: Implement demo authentication

**Files:**
- Create: `src/auth/auth-schema.ts`
- Create: `src/auth/demo-auth-gateway.ts`
- Create: `src/auth/auth-store.ts`
- Create: `src/components/auth/auth-hydrator.tsx`
- Modify: `app/layout.tsx`
- Create: `tests/unit/demo-auth.test.ts`

**Interfaces:**
- Produces: `DemoSession`, `loginSchema`, `registerSchema`, `createDemoAuthGateway`, `useAuthStore`.

- [ ] **Step 1: Write failing privacy tests**

```ts
import { createBrowserStorage } from "@/src/lib/browser-storage";
import { createDemoAuthGateway } from "@/src/auth/demo-auth-gateway";

it("stores a demo session but never the password", async () => {
  const values: string[] = [];
  const storage = createBrowserStorage({ setItem: (_key, value) => values.push(value), getItem: () => null, removeItem: () => {} } as unknown as Storage);
  const gateway = createDemoAuthGateway(storage);
  await gateway.register("collector@example.test", "correct-horse-battery");
  expect(values.join(" ")).not.toContain("correct-horse-battery");
});
```

Run: `npm test -- tests/unit/demo-auth.test.ts`
Expected: FAIL because the gateway does not exist.

- [ ] **Step 2: Define schemas and gateway**

```ts
// src/auth/auth-schema.ts
import { z } from "zod";
export const loginSchema = z.object({ email: z.email(), password: z.string().min(12) });
export const registerSchema = loginSchema.extend({ consent: z.literal(true) });
export type DemoSession = { id: string; email: string; displayName: string; mode: "demo" };
```

```ts
// src/auth/demo-auth-gateway.ts
import type { AuthGateway } from "@/src/domain/contracts";
import type { BrowserStorage } from "@/src/lib/browser-storage";
import type { DemoSession } from "./auth-schema";
import { loginSchema } from "./auth-schema";
const key = "vaulted.demo-session.v1";

export function createDemoAuthGateway(storage: BrowserStorage): AuthGateway<DemoSession> {
  const createSession = (email: string): DemoSession => ({ id: "demo-" + email.toLowerCase(), email: email.toLowerCase(), displayName: email.split("@")[0], mode: "demo" });
  return {
    async session() { return storage.get<DemoSession>(key); },
    async register(email, password) { loginSchema.parse({ email, password }); const session = createSession(email); storage.set(key, session); return session; },
    async login(email, password) { loginSchema.parse({ email, password }); const session = createSession(email); storage.set(key, session); return session; },
    async logout() { storage.remove(key); },
  };
}
```

Implement `useAuthStore` using `createBrowserStorage(typeof window === "undefined" ? undefined : window.sessionStorage)` so the demo email is cleared when the tab closes. Never use `localStorage` for the session and never store the password. Add `AuthHydrator`, call the store's `hydrate()` once in an effect, and mount it beside `CartHydrator` in `app/layout.tsx` so the header/account state is stable after hydration.

Run: `npm test -- tests/unit/demo-auth.test.ts`
Expected: PASS.

- [ ] **Step 3: Commit**

```powershell
git add src/auth src/components/auth/auth-hydrator.tsx app/layout.tsx tests/unit/demo-auth.test.ts
git commit -m "feat: add private demo authentication gateway"
```

### Task 4: Build login, registration, recovery and account pages

**Files:**
- Create: `app/(account)/login/page.tsx`
- Create: `app/(account)/register/page.tsx`
- Create: `app/(account)/forgot-password/page.tsx`
- Create: `app/(account)/account/page.tsx`
- Create: `src/components/auth/auth-form.tsx`
- Create: `src/components/auth/demo-notice.tsx`
- Test: `tests/unit/auth-form.test.tsx`

**Interfaces:**
- Consumes: `useAuthStore`, `loginSchema`, `registerSchema`.
- Produces: accessible demo account flows.

- [ ] **Step 1: Write failing form tests**

```tsx
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AuthForm } from "@/src/components/auth/auth-form";

it("keeps labels visible and reports validation errors", async () => {
  render(<AuthForm mode="register" />);
  await userEvent.click(screen.getByRole("button", { name: "Create demo account" }));
  expect(screen.getByLabelText("Email")).toHaveAccessibleDescription(/valid email/i);
  expect(screen.getByText(/no real account/i)).toBeVisible();
});
```

Run: `npm test -- tests/unit/auth-form.test.tsx`
Expected: FAIL because `AuthForm` does not exist.

- [ ] **Step 2: Implement one reusable labeled form**

```tsx
"use client";
import { useState } from "react";
import { loginSchema, registerSchema } from "@/src/auth/auth-schema";
import { useAuthStore } from "@/src/auth/auth-store";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const submitAuth = useAuthStore((state) => mode === "login" ? state.login : state.register);
  const [errors, setErrors] = useState<Record<string, string>>({});
  async function submit(formData: FormData) {
    const input = { email: String(formData.get("email") ?? ""), password: String(formData.get("password") ?? ""), consent: formData.get("consent") === "on" };
    const parsed = (mode === "login" ? loginSchema : registerSchema).safeParse(input);
    if (!parsed.success) { setErrors(Object.fromEntries(parsed.error.issues.map((issue) => [String(issue.path[0]), issue.message]))); return; }
    await submitAuth(parsed.data.email, parsed.data.password);
  }
  return (
    <form action={submit} noValidate>
      <p>Demo only — no real account will be created.</p>
      <label>Email<input name="email" type="email" aria-describedby="email-error" /></label>
      <p id="email-error">{errors.email}</p>
      <label>Password<input name="password" type="password" aria-describedby="password-error" /></label>
      <p id="password-error">{errors.password}</p>
      {mode === "register" && <label><input name="consent" type="checkbox" /> I agree to the demo terms</label>}
      <button type="submit">{mode === "login" ? "Sign in to demo" : "Create demo account"}</button>
    </form>
  );
}
```

Create thin page components that supply the mode. The recovery page validates email and announces `No email was sent; this is a frontend demonstration.` The account page shows profile, addresses, orders and privacy-request empty states plus logout.

Run: `npm test -- tests/unit/auth-form.test.tsx && npm run build`
Expected: PASS and all account routes export.

- [ ] **Step 3: Commit**

```powershell
git add app/\(account\) src/components/auth tests/unit/auth-form.test.tsx
git commit -m "feat: add demo account experience"
```

### Task 5: Implement checkout schemas, draft and demo gateway

**Files:**
- Create: `src/checkout/checkout-schema.ts`
- Create: `src/checkout/demo-checkout-gateway.ts`
- Create: `src/checkout/checkout-store.ts`
- Create: `tests/unit/demo-checkout.test.ts`

**Interfaces:**
- Produces: `CheckoutDraft`, `CheckoutReceipt`, `checkoutDraftSchema`, `createDemoCheckoutGateway`, `useCheckoutStore`.

- [ ] **Step 1: Write failing checkout tests**

```ts
import { checkoutDraftSchema } from "@/src/checkout/checkout-schema";

it("rejects raw payment data even when the delivery draft is otherwise valid", () => {
  const result = checkoutDraftSchema.safeParse({
    contact: { email: "collector@example.test", phone: "3035550100" },
    delivery: { firstName: "Demo", lastName: "Collector", address1: "100 Test Way", address2: "", city: "Denver", region: "CO", postalCode: "80202", country: "US" },
    shippingMethod: "ground-demo",
    paymentDisplay: { method: "demo-card", last4: "4242" },
    payment: { cardNumber: "4111111111111111" },
  });
  expect(result.success).toBe(false);
});
```

Run: `npm test -- tests/unit/demo-checkout.test.ts`
Expected: FAIL because the checkout schema does not exist.

- [ ] **Step 2: Define exact safe checkout data**

```ts
import { z } from "zod";
export const checkoutDraftSchema = z.object({
  contact: z.object({ email: z.email(), phone: z.string().min(10) }),
  delivery: z.object({
    firstName: z.string().min(1), lastName: z.string().min(1), address1: z.string().min(3),
    address2: z.string(), city: z.string().min(2), region: z.string().length(2),
    postalCode: z.string().regex(/^\d{5}(?:-\d{4})?$/), country: z.literal("US"),
  }),
  shippingMethod: z.enum(["ground-demo", "priority-demo"]),
  paymentDisplay: z.object({ method: z.literal("demo-card"), last4: z.literal("4242") }).strict(),
}).strict();
export type CheckoutDraft = z.infer<typeof checkoutDraftSchema>;
export type CheckoutReceipt = { id: string; mode: "demo"; submittedAt: string; message: "No charge or order was created." };
```

- [ ] **Step 3: Implement demo-only submission**

```ts
import type { CheckoutGateway } from "@/src/domain/contracts";
import { checkoutDraftSchema, type CheckoutDraft, type CheckoutReceipt } from "./checkout-schema";

export function createDemoCheckoutGateway(): CheckoutGateway<CheckoutDraft, CheckoutReceipt> {
  return {
    async save(draft) { return checkoutDraftSchema.parse(draft); },
    async submitDemo(draft) {
      checkoutDraftSchema.parse(draft);
      return { id: "DEMO-VAULTED-0001", mode: "demo", submittedAt: new Date().toISOString(), message: "No charge or order was created." };
    },
  };
}
```

Implement `useCheckoutStore` with `step: 1 | 2 | 3`, in-memory `draft`, `receipt`, `saveStep`, `back` and `submitDemo`. It must not use `BrowserStorage`, `localStorage` or `sessionStorage`; refresh discards all contact and address values.

Run: `npm test -- tests/unit/demo-checkout.test.ts`
Expected: PASS; repository search for `cardNumber` and `securityCode` finds only the negative test.

- [ ] **Step 4: Commit**

```powershell
git add src/checkout tests/unit/demo-checkout.test.ts
git commit -m "feat: add safe demo checkout gateway"
```

### Task 6: Build the three-step checkout and success screen

**Files:**
- Create: `app/checkout/page.tsx`
- Create: `app/checkout/success/page.tsx`
- Create: `src/components/checkout/checkout-flow.tsx`
- Create: `src/components/checkout/contact-delivery-step.tsx`
- Create: `src/components/checkout/shipping-step.tsx`
- Create: `src/components/checkout/payment-review-step.tsx`
- Test: `tests/unit/checkout-flow.test.tsx`

**Interfaces:**
- Consumes: `useCartStore`, `useCheckoutStore`.
- Produces: keyboard-accessible three-step demo checkout.

- [ ] **Step 1: Write the failing step test**

```tsx
import { render, screen } from "@testing-library/react";
import { CheckoutFlow } from "@/src/components/checkout/checkout-flow";

it("starts at contact and clearly labels the demo", () => {
  render(<CheckoutFlow />);
  expect(screen.getByRole("heading", { name: "Contact & Delivery" })).toBeVisible();
  expect(screen.getByText(/no account, charge, or order/i)).toBeVisible();
});
```

Run: `npm test -- tests/unit/checkout-flow.test.tsx`
Expected: FAIL because the flow does not exist.

- [ ] **Step 2: Implement the flow controller**

```tsx
"use client";
import { useCheckoutStore } from "@/src/checkout/checkout-store";
import { ContactDeliveryStep } from "./contact-delivery-step";
import { ShippingStep } from "./shipping-step";
import { PaymentReviewStep } from "./payment-review-step";

export function CheckoutFlow() {
  const step = useCheckoutStore((state) => state.step);
  const cart = useCartStore();
  if (!cart.hydrated) return <main className="container py-12"><p role="status">Loading demo cart…</p></main>;
  if (!cart.lines.length) return <main className="container py-12"><h1>Your cart is empty</h1><Link href="/collections/all/">Browse protection gear</Link></main>;
  if (!cart.noticesAcknowledged) return <main className="container py-12"><h1>Review cart updates</h1><p>Confirm the updated price, quantity or availability before continuing.</p><Link href="/cart/">Return to cart</Link></main>;
  return (
    <main className="container max-w-4xl py-12">
      <p role="note">Demo only — no account, charge, or order will be created.</p>
      <ol aria-label="Checkout progress"><li aria-current={step === 1 ? "step" : undefined}>Contact &amp; Delivery</li><li aria-current={step === 2 ? "step" : undefined}>Shipping</li><li aria-current={step === 3 ? "step" : undefined}>Payment &amp; Review</li></ol>
      {step === 1 && <ContactDeliveryStep />}
      {step === 2 && <ShippingStep />}
      {step === 3 && <PaymentReviewStep />}
    </main>
  );
}
```

Import `Link` and `useCartStore`, and call `cart.hydrate()` once from an effect when the checkout mounts. The loading, empty and cart-update guards are navigable and never flash the address form before cart state is known.

Each step uses persistent labels, Back and Continue buttons, and preserves accepted values only in memory. Failed validation renders an `aria-live="assertive"` error summary whose links target invalid fields, calls `focus()` on the first invalid control, and leaves all entered values intact. Use exact labels `Email`, `Phone`, `First name`, `Last name`, `Address`, `Apartment, suite, etc. (optional)`, `City`, `State`, and `ZIP code`; `State` is a US-state select. `PaymentReviewStep` displays `Demo card ending 4242`, cart items, subtotal, `Shipping: Not calculated in demo`, `Tax: Not calculated in demo`, `Government fees: Not calculated in demo` and `Demonstration total: subtotal only`. The final button reads `Complete demo checkout`; after submission it clears the cart and navigates to `/checkout/success/`.

- [ ] **Step 3: Implement page and success state**

```tsx
// app/checkout/page.tsx
import { CheckoutFlow } from "@/src/components/checkout/checkout-flow";
export default function CheckoutPage() { return <CheckoutFlow />; }
```

```tsx
// app/checkout/success/page.tsx
import Link from "next/link";
export default function SuccessPage() {
  return <main className="container py-20"><h1>Demo checkout complete</h1><p>No charge or order was created.</p><p>Reference: DEMO-VAULTED-0001</p><Link href="/collections/all/">Return to shopping</Link></main>;
}
```

Run: `npm test -- tests/unit/checkout-flow.test.tsx && npm run build`
Expected: PASS and checkout routes export.

- [ ] **Step 4: Commit**

```powershell
git add app/checkout src/components/checkout tests/unit/checkout-flow.test.tsx
git commit -m "feat: build transparent demo checkout"
```

### Task 7: Verify the commerce journey

**Files:**
- Create: `tests/e2e/commerce.spec.ts`

**Interfaces:**
- Consumes: product, cart, registration, account and checkout routes.
- Produces: end-to-end commerce coverage without network mutations.

- [ ] **Step 1: Add the browser journey**

```ts
import { test, expect } from "@playwright/test";

test("adds a product, creates a demo session and completes demo checkout", async ({ page }) => {
  await page.goto("/products/maglock-35-holder/");
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByRole("status")).toContainText("added to cart");
  await page.goto("/cart/");
  await expect(page.getByText("$19.99")).toBeVisible();
  await page.goto("/register/");
  await page.getByLabel("Email").fill("collector@example.test");
  await page.getByLabel("Password").fill("correct-horse-battery");
  await page.getByLabel(/agree/i).check();
  await page.getByRole("button", { name: "Create demo account" }).click();
  await page.goto("/checkout/");
  await expect(page.getByText(/no account, charge, or order/i)).toBeVisible();
  await page.getByLabel("Email").fill("collector@example.test");
  await page.getByLabel("Phone").fill("3035550100");
  await page.getByLabel("First name").fill("Demo");
  await page.getByLabel("Last name").fill("Collector");
  await page.getByLabel("Address").fill("100 Test Way");
  await page.getByLabel("City").fill("Denver");
  await page.getByLabel("State").selectOption("CO");
  await page.getByLabel("ZIP code").fill("80202");
  await page.getByRole("button", { name: "Continue to shipping" }).click();
  await page.getByLabel(/ground demo/i).check();
  await page.getByRole("button", { name: "Continue to review" }).click();
  await page.getByRole("button", { name: "Complete demo checkout" }).click();
  await expect(page).toHaveURL(/\/checkout\/success\/$/);
  await expect(page.getByText(/no charge or order was created/i)).toBeVisible();
});
```

Run: `npm run test:e2e -- tests/e2e/commerce.spec.ts`
Expected: PASS in desktop and mobile Chromium.

- [ ] **Step 2: Verify no sensitive field is persisted**

Run:

```powershell
rg -n "cardNumber|securityCode|correct-horse-battery" src app
```

Expected: no matches.

- [ ] **Step 3: Run the phase quality gate and commit**

Run: `npm run qa`
Expected: all commands exit 0.

```powershell
git add tests/e2e/commerce.spec.ts
git commit -m "test: verify vaulted demo commerce journey"
```
