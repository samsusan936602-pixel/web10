# VAULTED Audit-Ready Commerce Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved Archive House storefront direction with a complete homepage, search, cart, local demo account flows, policy/help content, truthful launch gates, and responsive accessibility.

**Architecture:** Keep the published catalog behind `src/data/catalog.ts` and add focused local adapters for cart, demo authentication, and privacy consent using the existing browser-storage abstraction. Server-rendered marketing/catalog routes compose small client islands for persistence and forms; centralized site/legal configuration prevents invented production facts and supports fail-closed launch validation.

**Tech Stack:** Next.js 16 App Router, React 19, TypeScript 6, Tailwind CSS 4, Zustand 5, Zod 4, Vitest, Testing Library, Playwright on port 3100, axe-core.

**Execution note:** The user explicitly prohibited commits, pushes, and PRs. Each task ends with a verification checkpoint instead of a Git commit.

---

## File Structure

### Global design and shell

- Modify `app/globals.css` for the approved palette, responsive grid, focus, form, policy, and utility styles.
- Modify `app/layout.tsx` to mount cart, consent, and global announcement providers.
- Modify `src/components/layout/site-header.tsx` for the two-tier commerce header.
- Modify `src/components/layout/mobile-navigation.tsx` for complete mobile navigation.
- Modify `src/components/layout/site-footer.tsx` for five-column navigation and newsletter.
- Create `src/components/layout/site-search-form.tsx` for accessible header search.
- Create `src/components/layout/cart-link.tsx` for reactive cart count.

### Site configuration and legal content

- Create `src/config/site-config.ts` for demo mode, market, URLs, nullable business facts, and production validation.
- Create `src/legal/policies.ts` for truthful policy content.
- Create `src/components/legal/policy-page.tsx` for reusable rendering.
- Create policy and help routes under `app/policies`, `app/privacy-choices`, `app/contact`, `app/faq`, `app/protection-guide`, and `app/track-order`.

### Catalog and homepage

- Modify `app/page.tsx` to match the selected Option 3 reference.
- Create focused homepage sections under `src/components/home`.
- Modify `src/components/catalog/product-card.tsx` for selected visual treatment and cart/search reuse.
- Modify `app/products/[handle]/page.tsx` to add purchasing and related-product actions.
- Modify `app/collections/all/page.tsx` only where needed for global shell and route consistency.

### Search

- Create `src/catalog/local-catalog-repository.ts` implementing catalog list/search behavior.
- Create `app/search/page.tsx` and `src/components/search/search-results.tsx`.

### Cart

- Create `src/cart/cart.ts`, `src/cart/local-cart-gateway.ts`, and `src/cart/use-cart-store.ts`.
- Create `src/components/cart/add-to-cart-button.tsx`, `cart-drawer.tsx`, and `cart-page.tsx`.
- Create `app/cart/page.tsx`.

### Demo authentication

- Create `src/auth/session.ts`, `src/auth/local-auth-gateway.ts`, and `src/auth/use-auth-store.ts`.
- Create `src/components/auth/auth-form.tsx` and `account-panel.tsx`.
- Create `app/login/page.tsx`, `app/register/page.tsx`, and `app/account/page.tsx`.

### Privacy

- Create `src/privacy/consent.ts`, `src/privacy/local-consent-gateway.ts`, and `src/privacy/use-consent-store.ts`.
- Create `src/components/privacy/consent-banner.tsx` and `privacy-choices-form.tsx`.
- Create `src/types/navigator.d.ts`.

### SEO, resilience, and QA

- Create `src/seo/metadata.ts`, `app/robots.ts`, `app/sitemap.ts`, `app/not-found.tsx`, and `app/error.tsx`.
- Create `scripts/verify-static-export.ts`.
- Add focused unit and E2E tests described below.
- Create `design-qa.md` after reference-to-implementation comparison.

## Task 1: Lock Catalog and Launch Invariants

**Files:**

- Create: `src/config/site-config.ts`
- Create: `tests/unit/site-config.test.ts`
- Modify: `src/catalog/storefront.ts`
- Test: `tests/unit/catalog-page.test.tsx`

- [ ] **Step 1: Write failing configuration and catalog-boundary tests**

Add tests asserting:

```ts
expect(siteConfig.market).toEqual({ country: "US", currency: "USD" });
expect(siteConfig.mode).toBe("demo");
expect(() => assertProductionReady(siteConfig)).toThrow(/legal entity/i);
expect(catalog).toHaveLength(117);
expect(new Set(catalog.map((product) => product.category))).toEqual(
  new Set([
    "card-protection",
    "graded-storage",
    "binder-systems",
    "comic-protection",
    "coin-stamp-storage",
  ]),
);
expect(catalog.every((product) => product.rightsStatus === "licensed-import")).toBe(true);
```

- [ ] **Step 2: Run the focused tests and verify the new imports fail**

Run:

```powershell
npm test -- tests/unit/site-config.test.ts tests/unit/catalog-page.test.tsx
```

Expected: `site-config` import fails while the existing catalog test remains intact.

- [ ] **Step 3: Implement truthful centralized configuration**

Define `SiteConfig` with:

- `mode: "demo" | "production"`
- US/USD market
- `siteUrl`
- nullable legal entity, addresses, support/privacy contacts, carriers, shipping timing, return timing, warranty scope, and tax/fee handling
- `assertProductionReady()` that rejects missing values, `.example` domains, and strings containing `DEMO`.

- [ ] **Step 4: Re-run the focused tests**

Run:

```powershell
npm test -- tests/unit/site-config.test.ts tests/unit/catalog-page.test.tsx
```

Expected: all tests pass and report 117 products across five allowed categories.

## Task 2: Build the Complete Commerce Header and Footer

**Files:**

- Modify: `src/components/layout/site-header.tsx`
- Modify: `src/components/layout/mobile-navigation.tsx`
- Modify: `src/components/layout/site-footer.tsx`
- Create: `src/components/layout/site-search-form.tsx`
- Create: `src/components/layout/cart-link.tsx`
- Modify: `app/layout.tsx`
- Test: `tests/unit/site-shell.test.tsx`
- Test: `tests/unit/app-shell.test.tsx`

- [ ] **Step 1: Extend shell tests before implementation**

Assert the rendered shell exposes:

```ts
expect(screen.getByRole("search", { name: /site search/i })).toBeInTheDocument();
expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute("href", "/login/");
expect(screen.getByRole("link", { name: /cart/i })).toHaveAttribute("href", "/cart/");
expect(screen.getByRole("navigation", { name: /policies/i })).toBeInTheDocument();
expect(screen.getByRole("link", { name: /returns & refunds/i })).toBeInTheDocument();
```

- [ ] **Step 2: Run shell tests and confirm failure**

Run:

```powershell
npm test -- tests/unit/site-shell.test.tsx tests/unit/app-shell.test.tsx
```

Expected: failures for missing search, account, cart, and policy navigation.

- [ ] **Step 3: Implement the approved shell**

Build:

- source-authorized utility strip;
- US/USD, support, and track-order links;
- wordmark, GET search form, account link, reactive cart count;
- desktop category navigation;
- accessible mobile drawer with Escape close and focus restoration;
- newsletter block;
- Shop, Help, Account, Company, and Policies footer navigation;
- payment-method labels explicitly presented as supported-layout placeholders in demo mode, not active payment claims.

- [ ] **Step 4: Run shell tests**

Run:

```powershell
npm test -- tests/unit/site-shell.test.tsx tests/unit/app-shell.test.tsx
```

Expected: all shell assertions pass.

## Task 3: Rebuild the Homepage in the Selected Direction

**Files:**

- Modify: `app/page.tsx`
- Modify: `app/globals.css`
- Create: `src/components/home/archive-hero.tsx`
- Create: `src/components/home/category-entrances.tsx`
- Create: `src/components/home/material-story.tsx`
- Create: `src/components/home/protection-process.tsx`
- Create: `src/components/home/trust-services.tsx`
- Modify: `src/components/catalog/product-card.tsx`
- Test: `tests/unit/home-page.test.tsx`
- Modify: `tests/e2e/foundation.spec.ts`

- [ ] **Step 1: Write homepage structure and alignment tests**

Assert:

```ts
expect(screen.getByRole("heading", { level: 1, name: /archive starts with protection/i })).toBeInTheDocument();
expect(screen.getAllByTestId("category-entry")).toHaveLength(5);
expect(screen.getByRole("heading", { name: /curated for serious collections/i })).toBeInTheDocument();
expect(screen.getByRole("heading", { name: /materials.*compatibility.*confidence/i })).toBeInTheDocument();
expect(screen.getByText(/117 products/i)).toBeInTheDocument();
```

The E2E check measures each desktop category tile and asserts equal heights plus aligned action baselines within two CSS pixels.

- [ ] **Step 2: Run tests and confirm the selected content is absent**

Run:

```powershell
npm test -- tests/unit/home-page.test.tsx
```

Expected: fails on the selected hero and section headings.

- [ ] **Step 3: Implement Option 3 faithfully**

Use the selected generated reference:

`C:\Users\app\.codex\generated_images\019f6aa8-2ee8-7380-ad50-43ce59d79901\call_LlRq4yfUs62PvWMvmA8nYANG.png`

Implement the section order from the approved specification. The category component uses:

```css
grid-template-rows: auto minmax(4.5rem, auto) minmax(7rem, 1fr) auto;
```

at the five-column breakpoint so icons/numbers, headings, descriptions, and CTAs remain aligned. Use approved catalog media only.

- [ ] **Step 4: Run homepage unit tests**

Run:

```powershell
npm test -- tests/unit/home-page.test.tsx tests/unit/catalog-page.test.tsx
```

Expected: homepage and catalog invariants pass.

## Task 4: Implement Real-Catalog Search

**Files:**

- Create: `src/catalog/local-catalog-repository.ts`
- Create: `src/components/search/search-results.tsx`
- Create: `app/search/page.tsx`
- Create: `tests/unit/catalog-search.test.ts`
- Create: `tests/unit/search-page.test.tsx`
- Create: `tests/e2e/search.spec.ts`

- [ ] **Step 1: Write repository and page tests**

Cover:

- case-insensitive title, brand, category, material, and compatibility search;
- only licensed-import results;
- query reflected in the search input;
- accessible result count;
- empty state with all-products and five-category recovery links.

- [ ] **Step 2: Run tests and verify missing-module failure**

Run:

```powershell
npm test -- tests/unit/catalog-search.test.ts tests/unit/search-page.test.tsx
```

Expected: repository and page imports fail.

- [ ] **Step 3: Implement the repository and route**

`createLocalCatalogRepository(catalog)` implements `CatalogRepository<Product>`. `app/search/page.tsx` reads `searchParams.q`, renders the shared search form and product cards, and never imports `catalog.generated.json`.

- [ ] **Step 4: Run unit tests**

Run:

```powershell
npm test -- tests/unit/catalog-search.test.ts tests/unit/search-page.test.tsx
```

Expected: all search unit tests pass.

## Task 5: Implement the Persistent Demo Cart

**Files:**

- Create: `src/cart/cart.ts`
- Create: `src/cart/local-cart-gateway.ts`
- Create: `src/cart/use-cart-store.ts`
- Create: `src/components/cart/add-to-cart-button.tsx`
- Create: `src/components/cart/cart-drawer.tsx`
- Create: `src/components/cart/cart-page.tsx`
- Create: `app/cart/page.tsx`
- Modify: `app/products/[handle]/page.tsx`
- Modify: `app/layout.tsx`
- Create: `tests/unit/cart-gateway.test.ts`
- Create: `tests/unit/cart-page.test.tsx`
- Create: `tests/e2e/cart.spec.ts`

- [ ] **Step 1: Write cart behavior tests**

Cover:

```ts
await gateway.add(product.variants[0].id, 1);
expect((await gateway.read()).lines).toHaveLength(1);
await gateway.update(lineId, 2);
expect((await gateway.read()).subtotal.amount).toBe(unitPrice * 2);
await gateway.remove(lineId);
expect((await gateway.read()).lines).toEqual([]);
```

Also assert quantity clamps to published availability and unknown/unlicensed variants are rejected.

- [ ] **Step 2: Run focused tests and confirm failure**

Run:

```powershell
npm test -- tests/unit/cart-gateway.test.ts tests/unit/cart-page.test.tsx
```

Expected: cart modules do not exist.

- [ ] **Step 3: Implement gateway, store, drawer, page, and PDP action**

Persist only variant IDs and quantities under a versioned browser-storage key. Rehydrate display data from `src/data/catalog.ts`, calculate USD subtotal from current product prices, and label tax/shipping/payment/order creation as unavailable in demo mode.

- [ ] **Step 4: Run cart unit tests**

Run:

```powershell
npm test -- tests/unit/cart-gateway.test.ts tests/unit/cart-page.test.tsx tests/unit/product-detail-page.test.tsx
```

Expected: cart and PDP tests pass.

## Task 6: Implement Local Demo Registration, Sign-In, and Account

**Files:**

- Create: `src/auth/session.ts`
- Create: `src/auth/local-auth-gateway.ts`
- Create: `src/auth/use-auth-store.ts`
- Create: `src/components/auth/auth-form.tsx`
- Create: `src/components/auth/account-panel.tsx`
- Create: `app/login/page.tsx`
- Create: `app/register/page.tsx`
- Create: `app/account/page.tsx`
- Create: `tests/unit/auth-gateway.test.ts`
- Create: `tests/unit/auth-pages.test.tsx`
- Create: `tests/e2e/auth.spec.ts`

- [ ] **Step 1: Write authentication safety tests**

Cover:

- email normalization;
- password validation without persistence;
- local session stores email/display name only;
- login rejects an unregistered local email;
- logout removes the session;
- rendered pages disclose demo behavior.

Explicitly assert:

```ts
expect(JSON.stringify(storageDump)).not.toContain(password);
```

- [ ] **Step 2: Run focused tests and confirm failure**

Run:

```powershell
npm test -- tests/unit/auth-gateway.test.ts tests/unit/auth-pages.test.tsx
```

Expected: auth modules and routes do not exist.

- [ ] **Step 3: Implement the demo flow**

Forms use labeled fields, autocomplete attributes, inline validation, focus-on-error, success live regions, and links between login/register. Account renders profile, address, orders, privacy request, and wishlist demo states without suggesting real backend storage.

- [ ] **Step 4: Run authentication tests**

Run:

```powershell
npm test -- tests/unit/auth-gateway.test.ts tests/unit/auth-pages.test.tsx
```

Expected: all auth tests pass and no password is persisted.

## Task 7: Publish Help, Policy, and Privacy Routes

**Files:**

- Create: `src/legal/policies.ts`
- Create: `src/components/legal/policy-page.tsx`
- Create: `app/policies/page.tsx`
- Create: `app/policies/[policy]/page.tsx`
- Create: `app/contact/page.tsx`
- Create: `app/faq/page.tsx`
- Create: `app/protection-guide/page.tsx`
- Create: `app/track-order/page.tsx`
- Create: `src/privacy/consent.ts`
- Create: `src/privacy/local-consent-gateway.ts`
- Create: `src/privacy/use-consent-store.ts`
- Create: `src/components/privacy/consent-banner.tsx`
- Create: `src/components/privacy/privacy-choices-form.tsx`
- Create: `app/privacy-choices/page.tsx`
- Create: `src/types/navigator.d.ts`
- Modify: `app/layout.tsx`
- Create: `tests/unit/policy-content.test.ts`
- Create: `tests/unit/consent-gateway.test.ts`
- Create: `tests/e2e/privacy.spec.ts`

- [ ] **Step 1: Write truthful-policy and GPC tests**

Assert every required policy exists, reads all business facts from `siteConfig`, contains demo disclosure where needed, and contains none of:

```ts
["30-day", "1-2 business days", "free shipping", "123 Main", "(555)"]
```

Test that GPC forces marketing and sale/targeted-ad preferences off and disabled.

- [ ] **Step 2: Run tests and verify missing modules**

Run:

```powershell
npm test -- tests/unit/policy-content.test.ts tests/unit/consent-gateway.test.ts
```

Expected: failures for missing legal and consent modules.

- [ ] **Step 3: Implement policy renderer, routes, consent banner, and privacy choices**

Generate static policy routes from a fixed allowlist. Contact and track-order forms return local demo feedback only. Optional consent defaults off; necessary storage remains on; GPC overrides conflicting values.

- [ ] **Step 4: Run policy/privacy tests**

Run:

```powershell
npm test -- tests/unit/policy-content.test.ts tests/unit/consent-gateway.test.ts
```

Expected: all policy and consent tests pass.

## Task 8: Add SEO, Recovery, and Static Route Integrity

**Files:**

- Create: `src/seo/metadata.ts`
- Create: `app/robots.ts`
- Create: `app/sitemap.ts`
- Create: `app/not-found.tsx`
- Create: `app/error.tsx`
- Create: `scripts/verify-static-export.ts`
- Modify: `package.json`
- Create: `tests/unit/seo.test.ts`
- Create: `tests/unit/static-routes.test.ts`

- [ ] **Step 1: Write SEO and route-integrity tests**

Assert demo robots disallows all indexing, sitemap omits login/account/cart, metadata is unique for products, and the static verifier includes all public policy/help routes.

- [ ] **Step 2: Run focused tests and confirm failure**

Run:

```powershell
npm test -- tests/unit/seo.test.ts tests/unit/static-routes.test.ts
```

Expected: missing SEO helpers and verifier.

- [ ] **Step 3: Implement metadata, robots, sitemap, recovery pages, and verifier**

Add `verify:static` to `package.json`. The verifier checks required `out/**/index.html` artifacts and all root-relative HTML links, reporting both referring file and missing target.

- [ ] **Step 4: Run focused tests and build**

Run:

```powershell
npm test -- tests/unit/seo.test.ts tests/unit/static-routes.test.ts
npm run build
npm run verify:static
```

Expected: tests pass, build succeeds, and every required public static route resolves.

## Task 9: Accessibility and Responsive Browser Coverage

**Files:**

- Create: `tests/e2e/accessibility.spec.ts`
- Create: `tests/e2e/layout.spec.ts`
- Modify: `tests/e2e/foundation.spec.ts`
- Modify: `playwright.config.ts` only if existing port-3100 behavior needs preservation

- [ ] **Step 1: Add axe, overflow, keyboard, and flow tests**

Run axe against representative home, catalog, PDP, search, cart, login, policy, and privacy routes. At 320, 375, 768, 1280, and 1440 widths assert no horizontal overflow. Test menu/drawer Escape behavior, focus restoration, form error focus, cart live-region feedback, and the end-to-end search/cart/auth flows.

- [ ] **Step 2: Run the new browser tests**

Run:

```powershell
npm run test:e2e -- tests/e2e/accessibility.spec.ts tests/e2e/layout.spec.ts
```

Expected: initial failures identify remaining accessibility or layout defects.

- [ ] **Step 3: Fix all serious/critical and P0-P2 defects**

Adjust semantic markup, labels, focus management, contrast, responsive spacing, and overflow without weakening assertions or changing the 3100 port.

- [ ] **Step 4: Re-run browser coverage**

Run:

```powershell
npm run test:e2e
```

Expected: every Playwright test passes on the configured 3100 server.

## Task 10: Product Design Comparison and Full QA

**Files:**

- Create: `design-qa.md`
- Create or update: `output/playwright/vaulted-audit-home-desktop.png`
- Create or update: `output/playwright/vaulted-audit-home-mobile.png`
- Modify implementation files only for issues found during comparison.

- [ ] **Step 1: Capture the implementation at matching state**

Use the project’s configured Playwright browser and port 3100 to capture the homepage at 1440px and mobile at 390px. Do not use or terminate port 3000.

- [ ] **Step 2: Compare the selected reference and implementation**

Open together:

- Reference: `C:\Users\app\.codex\generated_images\019f6aa8-2ee8-7380-ad50-43ce59d79901\call_LlRq4yfUs62PvWMvmA8nYANG.png`
- Implementation: `output/playwright/vaulted-audit-home-desktop.png`

Record layout, typography, spacing, color, asset, alignment, and responsive issues in `design-qa.md`.

- [ ] **Step 3: Fix P0, P1, and P2 design issues**

Repeat capture and comparison until `design-qa.md` ends with:

```md
final result: passed
```

Remaining P3 polish may be listed as follow-up notes.

- [ ] **Step 4: Run the complete requested QA**

Run each command independently and record its real exit result:

```powershell
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm audit --offline --audit-level=high
```

Expected:

- lint exits 0;
- typecheck exits 0;
- all unit/component tests pass;
- build exits 0 and exports all expected routes;
- all E2E tests pass on port 3100;
- offline audit reports no high-severity or critical vulnerability.

- [ ] **Step 5: Verify final catalog and working-tree invariants**

Run:

```powershell
npm run catalog:publish
git status --short
```

Expected: catalog publish reports 117 products across five categories, no unrelated user changes are discarded, and no commit/push/PR has been created.
