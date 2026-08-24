# VAULTED Production Policies Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace customer-visible prototype language with a complete formal U.S. storefront policy set using the confirmed operating terms.

**Architecture:** `src/legal/policies.ts` remains the single structured policy source.
`siteConfig` stores confirmed operating facts. UI routes consume those sources while
internal deployment checks continue to reject missing legal-entity facts.

**Tech Stack:** Next.js, React, TypeScript, Tailwind CSS, Vitest, Testing Library, Playwright.

---

### Task 1: Policy contract tests

**Files:**
- Modify: `tests/unit/policy-content.test.ts`
- Create: `tests/unit/customer-copy-compliance.test.ts`

- [ ] Assert ten policy routes, the 7-day return window, 1–3 day processing,
  3–8 day transit, 5–10 day refund timing, privacy categories, children, GPC,
  order cancellation and payment-security content.
- [ ] Scan customer-facing application and component sources for prohibited internal
  status phrases and permit only internal configuration, tests and catalog gates.
- [ ] Run the focused tests and confirm they fail against the existing copy.

### Task 2: Structured formal policies

**Files:**
- Modify: `src/config/site-config.ts`
- Modify: `src/legal/policies.ts`
- Modify: `app/policies/page.tsx`
- Modify: `src/components/layout/site-footer.tsx`

- [ ] Store the confirmed operating terms in `siteConfig`.
- [ ] Rewrite the eight existing policies and add `orders-cancellations` and
  `payment-security`.
- [ ] Replace policy-center and footer descriptions with formal customer language.
- [ ] Run the policy tests and confirm they pass.

### Task 3: Customer-facing commerce copy

**Files:**
- Modify: `src/components/layout/payment-methods.tsx`
- Modify: `src/components/cart/cart-page.tsx`
- Modify: `src/components/auth/auth-form.tsx`
- Modify: `src/components/auth/account-panel.tsx`
- Modify: `src/auth/local-auth-gateway.ts`
- Modify: `src/components/help/demo-contact-form.tsx`
- Modify: `src/components/help/demo-tracking-form.tsx`
- Modify: `app/contact/page.tsx`
- Modify: `app/track-order/page.tsx`
- Modify: `app/not-found.tsx`
- Modify: `app/faq/page.tsx`
- Modify: `src/components/home/trust-services.tsx`
- Modify: `src/components/privacy/consent-banner.tsx`
- Modify: `src/components/privacy/privacy-choices-form.tsx`

- [ ] Replace customer-visible internal-state language with formal store language.
- [ ] Change payment label to `Accepted payment methods`.
- [ ] Preserve honest browser-only behavior without using internal project terminology.
- [ ] Update the affected unit and end-to-end expectations.
- [ ] Run the copy-compliance and affected UI tests.

### Task 4: Full verification

- [ ] Run `npm run lint`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm test`.
- [ ] Run `npm run build`.
- [ ] Run `npm run test:e2e`.
- [ ] Run `npm audit --offline --audit-level=high`.
- [ ] Confirm no commit, push or pull request was created.

No commit, push or pull request is permitted for this task.

