# VAULTED Compliance and Quality Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add honest policy surfaces, Colorado-aware privacy controls, accessibility, motion, SEO, performance, and release gates that keep the static demo from being mistaken for a production transaction system.

**Architecture:** Legal copy is rendered from one validated `SiteConfig`; consent is handled by a typed local gateway that honors Global Privacy Control (GPC); automated accessibility and static-artifact tests run beside manual acceptance. Production validation is fail-closed until real company, fulfillment, tax, fee, and privacy-process details are supplied and reviewed.

**Tech Stack:** Next.js static export, React, TypeScript, Zod, Motion, Vitest, Testing Library, Playwright, axe-core and `@axe-core/playwright`.

## Official Compliance Baseline

- Colorado Privacy Act and consumer-rights guidance: `https://coag.gov/resources/colorado-privacy-act/`.
- Colorado recognized universal opt-out mechanisms: `https://coag.gov/opt-out/`.
- Colorado sales-tax and destination-sourcing guide: `https://tax.colorado.gov/sales-tax-guide`.
- Colorado retail-delivery-fee applicability and exemptions: `https://tax.colorado.gov/retail-delivery-fee-retailers`.
- Colorado retail-delivery-fee display/election rules: `https://tax.colorado.gov/retail-delivery-fee-collection-and-retailer-election`.
- Colorado HB 25-1090 pricing disclosure text: `https://content.leg.colorado.gov/sites/default/files/2025a_1090_signed.pdf`.
- FTC Mail, Internet, or Telephone Order Merchandise Rule guide: `https://www.ftc.gov/business-guidance/resources/business-guide-ftcs-mail-internet-or-telephone-order-merchandise-rule`.
- FTC CAN-SPAM compliance guide: `https://www.ftc.gov/business-guidance/resources/can-spam-act-compliance-guide-business`.
- U.S. Department of Justice web-accessibility guidance: `https://www.ada.gov/resources/web-guidance/`.

Recheck these official pages at production launch. The static demo must not calculate or state a sales-tax or retail-delivery-fee amount because the required company thresholds, customer destination and live rates are not available.

## Global Constraints

- Do not claim legal compliance merely because automated tests pass; counsel and tax review remain production launch gates.
- Do not publish invented legal-entity names, addresses, phone numbers, response times, shipping windows or return addresses.
- Demo mode may use visibly labeled `.example` values. `VAULTED_BUILD_MODE=production` must fail when any required value remains demo, empty or unreviewed.
- The privacy notice must explain categories, purposes, retention, disclosures, rights, request/appeal methods and GPC handling based on actual integrations.
- GPC must opt the browser out of sale/share and targeted advertising without requiring another confirmation.
- Necessary storage remains available; analytics and marketing remain off until an affirmative choice and must never override GPC.
- Policies use a visible effective date and contact route, but no fake legal promises.
- Target WCAG 2.2 AA; preserve keyboard access, visible focus, semantic headings, 200% zoom, screen-reader labels and reduced motion.

---

## File Map

- `src/config/site-config.ts` and `scripts/validate-production.ts`: fail-closed site identity and launch validation.
- `src/legal/*` and `app/policies/*`: structured policy content and routes.
- `src/privacy/*`, `app/privacy-choices/page.tsx`: GPC-aware consent behavior.
- `src/motion/*`: consistent, reduced-motion-safe animation presets.
- `app/robots.ts`, `app/sitemap.ts`, route metadata: search-engine output.
- `tests/unit/*`, `tests/e2e/*`, `scripts/verify-static-export.ts`: quality gates.

### Task 1: Create a fail-closed site and legal configuration

**Files:**
- Create: `src/config/site-config.ts`
- Create: `scripts/validate-production.ts`
- Create: `tests/unit/site-config.test.ts`
- Modify: `package.json`

- [ ] **Step 1: Write the failing production-validation tests**

```ts
import { describe, expect, it } from "vitest";
import { parseSiteConfig } from "@/src/config/site-config";

describe("production site configuration", () => {
  it("rejects example company data in production", () => {
    expect(() => parseSiteConfig({ mode: "production", legalName: "VAULTED Demo LLC", supportEmail: "support@vaulted.example" })).toThrow(/production/i);
  });

  it("permits visibly labeled demo data in demo mode", () => {
    expect(parseSiteConfig({ mode: "demo", legalName: "VAULTED Demo LLC", supportEmail: "support@vaulted.example" }).mode).toBe("demo");
  });
});
```

Run: `npm test -- tests/unit/site-config.test.ts`
Expected: FAIL because `parseSiteConfig` does not exist.

- [ ] **Step 2: Add the exact configuration contract**

```ts
// src/config/site-config.ts
import { z } from "zod";

const siteConfigSchema = z.object({
  mode: z.enum(["demo", "production"]),
  brandName: z.string().min(2).default("VAULTED"),
  siteUrl: z.url().refine((url) => new URL(url).protocol === "https:"),
  legalName: z.string().min(2),
  supportEmail: z.email(),
  privacyEmail: z.email(),
  businessAddress: z.string().min(8),
  returnAddress: z.string().min(8),
  supportPhone: z.string().min(10),
  dataProcessors: z.array(z.string().min(2)).min(1),
  paymentProvider: z.string().min(2),
  fulfillmentProviders: z.array(z.string().min(2)).min(1),
  privacyRequestMethod: z.string().min(8),
  policyEffectiveDate: z.iso.date(),
  privacyReviewStatus: z.enum(["pending", "approved"]),
  taxReviewStatus: z.enum(["pending", "approved"]),
  fulfillmentReviewStatus: z.enum(["pending", "approved"]),
});

const demoDefaults = {
  mode: "demo",
  brandName: "VAULTED",
  siteUrl: "https://vaulted.example",
  legalName: "VAULTED Demo LLC",
  supportEmail: "support@vaulted.example",
  privacyEmail: "privacy@vaulted.example",
  businessAddress: "Demo address — not a return address",
  returnAddress: "Demo return address — not operational",
  supportPhone: "+1 000 000 0000",
  dataProcessors: ["No third-party processors in demo"],
  paymentProvider: "No payment provider in demo",
  fulfillmentProviders: ["No fulfillment provider in demo"],
  privacyRequestMethod: "Demo only — requests are not transmitted",
  policyEffectiveDate: "2026-07-14",
  privacyReviewStatus: "pending",
  taxReviewStatus: "pending",
  fulfillmentReviewStatus: "pending",
} as const;

export function parseSiteConfig(input: Record<string, unknown>) {
  const definedInput = Object.fromEntries(Object.entries(input).filter(([, value]) => value !== undefined));
  const config = siteConfigSchema.parse({ ...demoDefaults, ...definedInput });
  if (config.mode === "production") {
    const serialized = JSON.stringify(config).toLowerCase();
    if (serialized.includes("demo") || serialized.includes(".example") || serialized.includes("pending") || serialized.includes("000 000")) {
      throw new Error("Production configuration contains demo or unreviewed values");
    }
  }
  return config;
}

export const siteConfig = parseSiteConfig({
  mode: process.env.VAULTED_BUILD_MODE === "production" ? "production" : "demo",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL,
  legalName: process.env.NEXT_PUBLIC_LEGAL_NAME,
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL,
  privacyEmail: process.env.NEXT_PUBLIC_PRIVACY_EMAIL,
  businessAddress: process.env.NEXT_PUBLIC_BUSINESS_ADDRESS,
  returnAddress: process.env.NEXT_PUBLIC_RETURN_ADDRESS,
  supportPhone: process.env.NEXT_PUBLIC_SUPPORT_PHONE,
  dataProcessors: process.env.NEXT_PUBLIC_DATA_PROCESSORS?.split(",").map((value) => value.trim()).filter(Boolean),
  paymentProvider: process.env.NEXT_PUBLIC_PAYMENT_PROVIDER,
  fulfillmentProviders: process.env.NEXT_PUBLIC_FULFILLMENT_PROVIDERS?.split(",").map((value) => value.trim()).filter(Boolean),
  privacyRequestMethod: process.env.NEXT_PUBLIC_PRIVACY_REQUEST_METHOD,
  privacyReviewStatus: process.env.PRIVACY_REVIEW_STATUS,
  taxReviewStatus: process.env.TAX_REVIEW_STATUS,
  fulfillmentReviewStatus: process.env.FULFILLMENT_REVIEW_STATUS,
});
```

- [ ] **Step 3: Add the build preflight**

```ts
// scripts/validate-production.ts
import { siteConfig } from "../src/config/site-config";

console.log(`Validated ${siteConfig.brandName} in ${siteConfig.mode} mode`);
```

Add scripts:

```json
{
  "validate:production": "tsx scripts/validate-production.ts",
  "build": "npm run validate:production && next build"
}
```

Run: `npm test -- tests/unit/site-config.test.ts && npm run validate:production`
Expected: tests pass and demo validation prints `Validated VAULTED in demo mode`.

- [ ] **Step 4: Prove production is fail-closed and commit**

Run: `$env:VAULTED_BUILD_MODE='production'; npm run validate:production; $code=$LASTEXITCODE; Remove-Item Env:VAULTED_BUILD_MODE; exit $code`
Expected: non-zero exit with `Production configuration contains demo or unreviewed values`.

```powershell
git add src/config/site-config.ts scripts/validate-production.ts tests/unit/site-config.test.ts package.json
git commit -m "feat: gate vaulted production identity"
```

### Task 2: Add structured policy routes and launch disclaimers

**Files:**
- Create: `src/legal/policies.ts`
- Create: `src/components/legal/policy-page.tsx`
- Create: `app/policies/page.tsx`
- Create: `app/policies/privacy/page.tsx`
- Create: `app/policies/cookies/page.tsx`
- Create: `app/policies/terms/page.tsx`
- Create: `app/policies/shipping/page.tsx`
- Create: `app/policies/returns/page.tsx`
- Create: `app/policies/warranty-care/page.tsx`
- Create: `app/policies/intellectual-property/page.tsx`
- Create: `app/policies/accessibility/page.tsx`
- Create: `app/contact/page.tsx`
- Create: `tests/unit/policy-content.test.ts`

- [ ] **Step 1: Write a failing policy-completeness test**

```ts
import { expect, it } from "vitest";
import { policies } from "@/src/legal/policies";

it("publishes every required policy with contact and effective date", () => {
  expect(Object.keys(policies).sort()).toEqual(["accessibility", "cookies", "intellectualProperty", "privacy", "returns", "shipping", "terms", "warrantyCare"]);
  for (const policy of Object.values(policies)) {
    expect(policy.sections.length).toBeGreaterThan(2);
    expect(policy.effectiveDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(policy.contactEmail).toContain("@");
  }
});
```

Run: `npm test -- tests/unit/policy-content.test.ts`
Expected: FAIL because `policies` does not exist.

- [ ] **Step 2: Implement structured, conditional policy data**

Use this exact shape in `src/legal/policies.ts`:

```ts
import { siteConfig } from "@/src/config/site-config";

export type Policy = {
  title: string;
  effectiveDate: string;
  contactEmail: string;
  sections: Array<{ heading: string; paragraphs: string[] }>;
};

const demoNotice = siteConfig.mode === "demo"
  ? "This is a static demonstration. It does not accept orders, payments, returns, privacy requests, or support requests."
  : "";

export const policies: Record<"privacy" | "cookies" | "terms" | "shipping" | "returns" | "warrantyCare" | "intellectualProperty" | "accessibility", Policy> = {
  privacy: {
    title: "Privacy Policy",
    effectiveDate: siteConfig.policyEffectiveDate,
    contactEmail: siteConfig.privacyEmail,
    sections: [
      { heading: "Scope and demo status", paragraphs: [demoNotice, "This notice describes the personal data processed by this storefront and the choices available to consumers."] },
      { heading: "Data, purposes, disclosures and retention", paragraphs: ["The production notice must enumerate actual data categories, purposes, processors, disclosure categories and retention criteria before launch."] },
      { heading: "Colorado privacy rights", paragraphs: ["Where applicable, Colorado consumers may request access, correction, deletion and portability, and may opt out of sale, targeted advertising and certain profiling. The production process must also provide authentication and an appeal route."] },
      { heading: "Universal opt-out signals", paragraphs: ["Where applicable, recognized universal opt-out signals such as Global Privacy Control are processed as an opt-out of sale and targeted advertising for this browser."] },
    ],
  },
  cookies: { title: "Cookie Preferences", effectiveDate: siteConfig.policyEffectiveDate, contactEmail: siteConfig.privacyEmail, sections: [
    { heading: "Demo status", paragraphs: [demoNotice] },
    { heading: "Necessary storage", paragraphs: ["Necessary browser storage supports requested cart, demo-session and privacy-choice behavior and cannot be disabled through the preference tool."] },
    { heading: "Optional technologies", paragraphs: ["Analytics, marketing and targeted-advertising technologies remain off by default. The production notice must name every actual provider, purpose and retention period."] },
    { heading: "Manage preferences", paragraphs: ["Use Your Privacy Choices to accept, reject or reset optional categories. Recognized universal opt-out signals override conflicting sale or targeted-advertising preferences where applicable."] },
  ] },
  terms: { title: "Terms of Use", effectiveDate: siteConfig.policyEffectiveDate, contactEmail: siteConfig.supportEmail, sections: [
    { heading: "Demo status", paragraphs: [demoNotice] },
    { heading: "Permitted use", paragraphs: ["Do not misuse, disrupt or attempt unauthorized access to the site."] },
    { heading: "Products and transactions", paragraphs: ["Product concepts, availability, totals and checkout results in demo mode are illustrative and create no sale or contract."] },
  ] },
  shipping: { title: "Shipping Policy", effectiveDate: siteConfig.policyEffectiveDate, contactEmail: siteConfig.supportEmail, sections: [
    { heading: "Demo status", paragraphs: [demoNotice] },
    { heading: "Destinations and timing", paragraphs: ["Production destinations, processing time, carriers, delivery estimates and restrictions must be supplied from the approved fulfillment operation before launch."] },
    { heading: "Taxes and fees", paragraphs: ["Tax and Colorado retail delivery fee eligibility depend on the transaction and business facts; demo checkout does not calculate either amount."] },
  ] },
  returns: { title: "Returns and Refunds", effectiveDate: siteConfig.policyEffectiveDate, contactEmail: siteConfig.supportEmail, sections: [
    { heading: "Demo status", paragraphs: [demoNotice] },
    { heading: "Eligibility", paragraphs: ["The production return window, condition rules, exclusions and proof-of-purchase requirements must be approved before launch."] },
    { heading: "Process and refunds", paragraphs: ["A verified return address, instructions, refund method, timing and shipping responsibility must be published before launch."] },
  ] },
  warrantyCare: { title: "Warranty and Product Care", effectiveDate: siteConfig.policyEffectiveDate, contactEmail: siteConfig.supportEmail, sections: [
    { heading: "Demo status", paragraphs: [demoNotice] },
    { heading: "Care guidance", paragraphs: ["Follow the material-specific care and warning information shown on the applicable product page."] },
    { heading: "Warranty scope", paragraphs: ["Production warranty coverage, exclusions, claim evidence, remedies and statutory-rights language must be approved before launch; demo products carry no warranty."] },
  ] },
  intellectualProperty: { title: "Intellectual Property and Takedown Contact", effectiveDate: siteConfig.policyEffectiveDate, contactEmail: siteConfig.supportEmail, sections: [
    { heading: "Site materials", paragraphs: ["The production notice must identify ownership or licensed use of site branding, copy, product data and media without claiming rights in third-party collectibles."] },
    { heading: "Report a concern", paragraphs: ["A production report must include the work, disputed URL, contact information, good-faith statement and authority to act. Demo contact routes do not transmit requests."] },
    { heading: "Review process", paragraphs: ["The verified production process must document intake, preservation, review, removal where appropriate, counter-notice handling where applicable and response records."] },
  ] },
  accessibility: { title: "Accessibility Statement", effectiveDate: siteConfig.policyEffectiveDate, contactEmail: siteConfig.supportEmail, sections: [
    { heading: "Our approach", paragraphs: ["VAULTED targets WCAG 2.2 Level AA and tests keyboard, zoom, assistive technology and reduced-motion behavior."] },
    { heading: "Feedback", paragraphs: ["Contact us with the page, task, assistive technology and problem encountered. Production response expectations must be approved before launch."] },
    { heading: "Known limitations", paragraphs: [demoNotice] },
  ] },
};
```

- [ ] **Step 3: Build one reusable policy renderer and five static routes**

`PolicyPage` renders one `<h1>`, effective date, demo banner, linked table of contents, `<section>` per entry and contact link. Each route imports one record and exports route metadata. `app/policies/page.tsx` lists all eight policies plus `Your Privacy Choices` and `Contact Us`; the cookie policy links directly to `/privacy-choices/`. `app/contact/page.tsx` must show the same demo notice and must not present a form that implies messages are transmitted.

Run: `npm test -- tests/unit/policy-content.test.ts && npm run build`
Expected: test passes and all policy/contact routes are present in `out/`.

- [ ] **Step 4: Commit**

```powershell
git add src/legal src/components/legal app/policies app/contact tests/unit/policy-content.test.ts
git commit -m "feat: publish vaulted policy center"
```

### Task 3: Implement privacy choices and Global Privacy Control

**Files:**
- Create: `src/privacy/consent.ts`
- Create: `src/privacy/local-consent-gateway.ts`
- Create: `src/privacy/use-consent-store.ts`
- Create: `src/components/privacy/consent-banner.tsx`
- Create: `src/components/privacy/privacy-choices-form.tsx`
- Create: `app/privacy-choices/page.tsx`
- Modify: `app/layout.tsx`
- Create: `tests/unit/consent-gateway.test.ts`
- Create: `tests/e2e/privacy.spec.ts`

- [ ] **Step 1: Write failing GPC behavior tests**

```ts
import { expect, it } from "vitest";
import { createBrowserStorage } from "@/src/lib/browser-storage";
import { createLocalConsentGateway } from "@/src/privacy/local-consent-gateway";

it("forces sale and targeted advertising off when GPC is enabled", async () => {
  const gateway = createLocalConsentGateway(createBrowserStorage(), () => true);
  const saved = await gateway.save({ necessary: true, analytics: true, marketing: true, saleOrTargetedAds: true, updatedAt: "2026-07-14T00:00:00.000Z" });
  expect(saved).toMatchObject({ necessary: true, saleOrTargetedAds: false, marketing: false });
});
```

Run: `npm test -- tests/unit/consent-gateway.test.ts`
Expected: FAIL because the gateway does not exist.

- [ ] **Step 2: Implement the consent contract and gateway**

```ts
// src/privacy/consent.ts
export type ConsentState = {
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  saleOrTargetedAds: boolean;
  updatedAt: string;
};

export const DEFAULT_CONSENT: ConsentState = {
  necessary: true,
  analytics: false,
  marketing: false,
  saleOrTargetedAds: false,
  updatedAt: "",
};
```

```ts
// src/privacy/local-consent-gateway.ts
import type { ConsentGateway } from "@/src/domain/contracts";
import type { BrowserStorage } from "@/src/lib/browser-storage";
import { DEFAULT_CONSENT, type ConsentState } from "./consent";

const KEY = "vaulted:consent:v1";
export function createLocalConsentGateway(storage: BrowserStorage, hasGpc = () => typeof navigator !== "undefined" && navigator.globalPrivacyControl === true): ConsentGateway<ConsentState> {
  const enforce = (value: ConsentState): ConsentState => hasGpc()
    ? { ...value, marketing: false, saleOrTargetedAds: false }
    : value;
  return {
    async read() { return enforce(storage.get<ConsentState>(KEY) ?? DEFAULT_CONSENT); },
    async save(value) { const next = enforce(value); storage.set(KEY, next); return next; },
    globalPrivacyControl: hasGpc,
  };
}
```

Add `src/types/navigator.d.ts`:

```ts
interface Navigator { globalPrivacyControl?: boolean }
```

- [ ] **Step 3: Build accessible banner and choices page**

The banner has `Accept optional`, `Reject optional`, and `Manage choices`; no option is pre-enabled. The choices page shows necessary storage as always on, separate optional toggles, current GPC status, saved confirmation in an `aria-live="polite"` region, and a link to the privacy policy. `app/layout.tsx` mounts the banner after the page shell.

- [ ] **Step 4: Verify GPC in a browser test**

```ts
import { expect, test } from "@playwright/test";

test("honors GPC without an extra confirmation", async ({ page }) => {
  await page.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { value: true }));
  await page.goto("/privacy-choices/");
  await expect(page.getByText(/global privacy control detected/i)).toBeVisible();
  await expect(page.getByLabel(/sale or targeted advertising/i)).not.toBeChecked();
  await expect(page.getByLabel(/sale or targeted advertising/i)).toBeDisabled();
});
```

Run: `npm test -- tests/unit/consent-gateway.test.ts && npm run test:e2e -- tests/e2e/privacy.spec.ts`
Expected: both suites pass.

- [ ] **Step 5: Commit**

```powershell
git add src/privacy src/types/navigator.d.ts src/components/privacy app/privacy-choices app/layout.tsx tests/unit/consent-gateway.test.ts tests/e2e/privacy.spec.ts
git commit -m "feat: honor colorado privacy choices"
```

### Task 4: Add purposeful motion with a reduced-motion contract

**Files:**
- Create: `src/motion/presets.ts`
- Create: `src/motion/use-motion-preference.ts`
- Modify: `src/components/home/hero.tsx`
- Modify: `src/components/home/category-showcase.tsx`
- Modify: `src/components/catalog/product-card.tsx`
- Modify: `src/components/catalog/product-gallery.tsx`
- Modify: `src/components/catalog/product-purchase-panel.tsx`
- Modify: `src/components/catalog/catalog-browser.tsx`
- Modify: `src/components/cart/cart-drawer.tsx`
- Create: `tests/unit/motion-preference.test.tsx`

- [ ] **Step 1: Write a failing reduced-motion test**

```tsx
import { render, screen } from "@testing-library/react";
import { MotionProbe } from "@/src/motion/use-motion-preference";

it("reports reduced motion when the media query matches", () => {
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} }) as MediaQueryList;
  render(<MotionProbe />);
  expect(screen.getByTestId("motion-mode")).toHaveTextContent("reduced");
});
```

- [ ] **Step 2: Implement centralized presets**

```ts
// src/motion/presets.ts
export const motionPresets = {
  reveal: { initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.32 } },
  drawer: { initial: { x: "100%" }, animate: { x: 0 }, exit: { x: "100%" }, transition: { duration: 0.24 } },
  reduced: { initial: false, animate: { opacity: 1 }, transition: { duration: 0 } },
} as const;
```

`use-motion-preference.ts` subscribes to `(prefers-reduced-motion: reduce)` with `addEventListener("change", ...)`; `MotionProbe` is test-only exported. Every animated component chooses `motionPresets.reduced` when true. Animate opacity/transform only. Add: staggered hero copy/media reveal; pointer-controlled edge highlight with a maximum 12px media displacement; 1.02 maximum product/category hover scale; 240ms cart drawer; 160ms filter/result transition; 220–320ms purchase-panel snap confirmation. Avoid continuous loops and scroll-bound layout work. Reduced mode disables displacement, stagger, scale and nonessential transitions while preserving immediate state confirmation.

- [ ] **Step 3: Verify and commit**

Run: `npm test -- tests/unit/motion-preference.test.tsx && npm run test:e2e`
Expected: test passes; all flows remain usable with reduced motion.

```powershell
git add src/motion src/components/home/hero.tsx src/components/home/category-showcase.tsx src/components/catalog/product-card.tsx src/components/catalog/product-gallery.tsx src/components/catalog/product-purchase-panel.tsx src/components/catalog/catalog-browser.tsx src/components/cart/cart-drawer.tsx tests/unit/motion-preference.test.tsx
git commit -m "feat: add reduced-motion-safe interactions"
```

### Task 5: Add route metadata, sitemap, robots and structured data

**Files:**
- Create: `src/seo/metadata.ts`
- Create: `src/seo/product-json-ld.tsx`
- Create: `app/robots.ts`
- Create: `app/sitemap.ts`
- Modify: `app/layout.tsx`
- Modify: `app/products/[handle]/page.tsx`
- Modify: `app/collections/[category]/page.tsx`
- Create: `tests/unit/seo.test.ts`

- [ ] **Step 1: Write failing metadata tests**

```ts
import { expect, it } from "vitest";
import { productMetadata } from "@/src/seo/metadata";
import { catalog } from "@/src/data/catalog";

it("creates unique canonical product metadata", () => {
  const meta = productMetadata(catalog[0]);
  expect(meta.title).toContain(catalog[0].title);
  expect(meta.alternates?.canonical).toContain(`/products/${catalog[0].handle}/`);
});
```

- [ ] **Step 2: Implement static metadata and schema**

Use `https://vaulted.example` only in demo mode and block demo indexing:

```ts
// app/robots.ts
import type { MetadataRoute } from "next";
import { siteConfig } from "@/src/config/site-config";

export default function robots(): MetadataRoute.Robots {
  return siteConfig.mode === "demo"
    ? { rules: { userAgent: "*", disallow: "/" } }
    : { rules: { userAgent: "*", allow: "/" }, sitemap: `${siteConfig.siteUrl}/sitemap.xml` };
}
```

Product JSON-LD must represent protective supplies only, use canonical local images, use `Offer` only when production inventory and price are authoritative, and omit review/rating fields because no verified review source exists.

`app/sitemap.ts` must enumerate home, collections/all, five categories, search, protection guide, journal, all product handles, policy center, eight policy pages, privacy choices and contact. Exclude login, registration, account, cart, checkout and demo success routes. In demo mode use the demo origin only for build verification while robots blocks indexing; production requires `NEXT_PUBLIC_SITE_URL` to be a valid HTTPS non-`.example` origin.

- [ ] **Step 3: Build and inspect**

Run: `npm test -- tests/unit/seo.test.ts; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; npm run build; if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }; Get-Content out/robots.txt; if (-not (Test-Path out/sitemap.xml)) { exit 1 }`
Expected: metadata test passes, demo robots disallows all, and sitemap exists.

- [ ] **Step 4: Commit**

```powershell
git add src/seo app/robots.ts app/sitemap.ts app/layout.tsx app/products app/collections tests/unit/seo.test.ts
git commit -m "feat: add vaulted static seo metadata"
```

### Task 6: Enforce accessibility and static-export quality gates

**Files:**
- Create: `app/error.tsx`
- Create: `app/not-found.tsx`
- Create: `tests/e2e/accessibility.spec.ts`
- Create: `tests/e2e/layout.spec.ts`
- Create: `scripts/verify-static-export.ts`
- Create: `docs/verification/vaulted-manual-checklist.md`
- Modify: `package.json`

- [ ] **Step 1: Add honest error and not-found recovery**

```tsx
// app/error.tsx
"use client";
import Link from "next/link";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="container py-20"><h1>We could not load this page</h1><p>Your cart remains available in this tab.</p><div className="flex gap-4"><button onClick={reset}>Try again</button><Link href="/collections/all/">Return to all protection gear</Link></div></main>;
}
```

`app/not-found.tsx` renders `Page not found`, a plain explanation, and links to all products, the protection guide and search. Neither page uses a fake success illustration or blames the user. Add a browser test that opens an unknown URL, sees the recovery links, and returns to the catalog.

- [ ] **Step 2: Add axe tests for representative routes**

```ts
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const route of ["/", "/collections/card-protection/", "/products/archive-top-loader-100/", "/cart/", "/login/", "/checkout/", "/policies/privacy/", "/privacy-choices/"]) {
  test(`has no serious axe violations: ${route}`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((item) => ["serious", "critical"].includes(item.impact ?? ""))).toEqual([]);
  });
}
```

- [ ] **Step 3: Add viewport and overflow tests**

For widths `320`, `375`, `768`, `1280` and `1440`, visit home, collection, PDP, cart and checkout; assert `document.documentElement.scrollWidth <= document.documentElement.clientWidth`, header controls are reachable, dialogs restore focus, Escape closes overlays, and Tab never becomes trapped outside an open modal.

- [ ] **Step 4: Verify the static route artifact**

```ts
// scripts/verify-static-export.ts
import { existsSync } from "node:fs";

const required = [
  "out/index.html",
  "out/collections/card-protection/index.html",
  "out/products/archive-top-loader-100/index.html",
  "out/cart/index.html",
  "out/login/index.html",
  "out/checkout/index.html",
  "out/policies/privacy/index.html",
  "out/privacy-choices/index.html",
];
const missing = required.filter((file) => !existsSync(file));
if (missing.length) throw new Error(`Missing static routes:\n${missing.join("\n")}`);
console.log(`Verified ${required.length} static routes`);
```

Extend the script to recursively read every exported HTML file, extract root-relative `href` values, ignore fragments and non-HTTP schemes, map trailing-slash paths to `out/<path>/index.html`, and fail with the referring file plus missing target. Add `"verify:static": "tsx scripts/verify-static-export.ts"`.

- [ ] **Step 5: Run performance and manual acceptance**

In Chromium with production `out/` served locally, record home, collection and PDP Lighthouse runs at mobile emulation. Targets: performance ≥ 90, accessibility ≥ 95, best practices ≥ 95, SEO ≥ 95, LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms on the test machine. If the machine cannot produce stable lab metrics, record three runs and the median rather than weakening the target.

Complete `docs/verification/vaulted-manual-checklist.md` with:

- keyboard-only navigation and visible focus;
- screen-reader landmark/heading/form-label spot checks;
- 200% zoom and 320 CSS px reflow;
- reduced-motion behavior;
- product/media alt-text review;
- checkout demo wording, totals and no sensitive persistence;
- GPC, reject optional and consent reset;
- policy links and truthful demo/company information;
- no cards, random packs, blind boxes, raffles, breaks or gambling language.

- [ ] **Step 6: Run the phase gate and commit**

Run: `npm run qa && npm run verify:static`
Expected: every command exits 0.

```powershell
git add app/error.tsx app/not-found.tsx tests/e2e scripts/verify-static-export.ts docs/verification/vaulted-manual-checklist.md package.json
git commit -m "test: enforce vaulted release quality gates"
```
