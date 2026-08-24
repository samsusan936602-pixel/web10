# VAULTED Footer Payment Marks Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add truthful, responsive payment-method marks to the VAULTED footer.

**Architecture:** A focused server component owns the payment-method list and rendering.
`SiteFooter` composes it into the lowest metadata row while keeping the demo disclosure visible.

**Tech Stack:** Next.js, React, Tailwind CSS, React Icons, Vitest, Testing Library, Playwright.

---

### Task 1: Payment method component

**Files:**
- Create: `src/components/layout/payment-methods.tsx`
- Modify: `src/components/layout/site-footer.tsx`
- Test: `tests/unit/payment-methods.test.tsx`

- [ ] Write a failing component test that expects all five brand names, the
  `Planned payment methods` label and the inactive-demo disclosure.
- [ ] Run `npm test -- tests/unit/payment-methods.test.tsx` and confirm it fails.
- [ ] Install the exact `react-icons` dependency and implement compact branded badges.
- [ ] Insert the component into the footer metadata row with responsive wrapping.
- [ ] Run the focused unit test and confirm it passes.

### Task 2: Visual and quality verification

**Files:**
- Modify: `design-qa.md`
- Create: `output/playwright/vaulted-footer-payment-desktop.png`
- Create: `output/playwright/vaulted-footer-payment-mobile.png`
- Create: `output/playwright/vaulted-footer-payment-comparison.png`

- [ ] Run `npm run lint`, `npm run typecheck` and the focused unit test.
- [ ] Capture the footer at desktop and mobile widths on port 3100.
- [ ] Put the supplied reference and desktop footer capture into one comparison image.
- [ ] Inspect spacing, logo fidelity, color, copy and mobile wrapping.
- [ ] Update `design-qa.md` with the evidence and `final result: passed` only if no
  actionable P0, P1 or P2 issue remains.

No commit, push or pull request is permitted for this task.

