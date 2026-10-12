# VAULTED Foundation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Create the static-export Next.js foundation, Obsidian Archive design tokens, accessible shared UI, application shell, and backend-replaceable domain interfaces.

**Architecture:** App Router pages render to static HTML while client components own browser-only state. Shared components consume typed domain interfaces rather than local JSON, Shopify, or browser storage directly.

**Tech Stack:** Node.js 24 LTS, npm 11, Next.js 16.2.10, React 19.2.7, TypeScript 7.0.2, Tailwind CSS 4.3.2, Zustand 5.0.14, Zod 4.4.3, Motion 12.42.2, Vitest 4.1.10, Testing Library, Playwright 1.61.1.

## Global Constraints

- Read `docs/superpowers/specs/2026-07-14-vaulted-collectibles-store-design.md` before editing.
- Static output only: `output: 'export'`, `trailingSlash: true` and `images.unoptimized: true`.
- Use local or package-bundled fonts; no runtime font CDN request.
- Use semantic HTML before ARIA; every interactive element has a keyboard path and visible focus state.
- Do not add product, cart, auth or checkout behavior beyond the interfaces described here.
- Do not create visible placeholder art, CSS illustrations, fake reviews, countdowns or scarcity.

---

## File Map

- `package.json`: pinned scripts and dependencies.
- `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`: build configuration.
- `vitest.config.ts`, `tests/setup.ts`: unit-test configuration.
- `app/layout.tsx`, `app/page.tsx`, `app/globals.css`: static root and baseline page.
- `src/design/tokens.ts`: typed color, spacing and motion constants.
- `src/components/ui/*`: shared focused primitives.
- `src/components/layout/*`: header, mobile navigation, footer and page shell.
- `src/domain/contracts.ts`: cross-plan domain interfaces.
- `src/lib/browser-storage.ts`: safe browser-only storage wrapper.


### Task 4: Build the global page shell

**Files:**
- Create: `src/components/layout/site-header.tsx`
- Create: `src/components/layout/mobile-navigation.tsx`
- Create: `src/components/layout/site-footer.tsx`
- Modify: `app/layout.tsx`
- Test: `tests/unit/site-shell.test.tsx`

**Interfaces:**
- Produces: `SiteHeader`, `MobileNavigation` and `SiteFooter`.

- [ ] **Step 1: Write the failing shell test**

```tsx
import { render, screen } from "@testing-library/react";
import { SiteHeader } from "@/src/components/layout/site-header";

it("exposes shopping, search, account and cart navigation", () => {
  render(<SiteHeader />);
  expect(screen.getByRole("link", { name: "VAULTED" })).toHaveAttribute("href", "/");
  expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute("href", "/collections/all/");
  expect(screen.getByRole("link", { name: "Search" })).toHaveAttribute("href", "/search/");
  expect(screen.getByRole("link", { name: "Account" })).toHaveAttribute("href", "/account/");
  expect(screen.getByRole("link", { name: /cart/i })).toHaveAttribute("href", "/cart/");
});
```

Run: `npm test -- tests/unit/site-shell.test.tsx`
Expected: FAIL because the header does not exist.

- [ ] **Step 2: Implement the desktop-first semantic shell**

```tsx
// src/components/layout/site-header.tsx
import Link from "next/link";
import { Container } from "@/src/components/ui/container";
import { MobileNavigation } from "./mobile-navigation";

const links = [
  ["Shop", "/collections/all/"],
  ["Collections", "/collections/"],
  ["Protection Guide", "/guides/protection/"],
  ["Journal", "/journal/"],
] as const;

export function SiteHeader() {
  return (
    <header className="bg-[var(--obsidian)] text-[var(--warm-white)]">
      <p className="border-b border-white/10 py-2 text-center text-xs">Protection gear only. No random packs.</p>
      <Container className="flex min-h-20 items-center justify-between gap-6">
        <Link href="/" className="text-xl font-bold tracking-[0.18em]">VAULTED</Link>
        <nav aria-label="Primary" className="hidden gap-6 md:flex">
          {links.map(([label, href]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
        <nav aria-label="Utilities" className="hidden gap-4 md:flex">
          <Link href="/search/">Search</Link>
          <Link href="/account/">Account</Link>
          <Link href="/cart/">Cart <span aria-label="0 items">(0)</span></Link>
        </nav>
        <div className="flex items-center gap-3 md:hidden">
          <Link href="/search/">Search</Link>
          <Link href="/cart/">Cart <span aria-label="0 items">(0)</span></Link>
          <MobileNavigation />
        </div>
      </Container>
    </header>
  );
}
```

```tsx
// src/components/layout/mobile-navigation.tsx
"use client";
import { useState } from "react";
import Link from "next/link";
import { Button } from "@/src/components/ui/button";

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  return (
    <div className="md:hidden">
      <Button tone="quiet" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>Menu</Button>
      {open && (
        <div id="mobile-menu" role="dialog" aria-modal="true" aria-label="Navigation" className="fixed inset-0 z-50 bg-[var(--obsidian)] p-6 text-[var(--warm-white)]">
          <Button tone="quiet" autoFocus onClick={() => setOpen(false)}>Close menu</Button>
          <nav aria-label="Mobile" className="mt-12 grid gap-6 text-3xl">
            <Link href="/collections/all/">Shop</Link>
            <Link href="/collections/">Collections</Link>
            <Link href="/guides/protection/">Protection Guide</Link>
            <Link href="/journal/">Journal</Link>
            <Link href="/account/">Account</Link>
          </nav>
        </div>
      )}
    </div>
  );
}
```

Add a `useEffect` while the dialog is open that closes on Escape, keeps Tab/Shift+Tab within the dialog, locks background scrolling, returns focus to the Menu button on close, and closes after a navigation link is activated. Search and cart remain outside the menu button so they are always visible on mobile.

```tsx
// src/components/layout/site-footer.tsx
import Link from "next/link";
import { Container } from "@/src/components/ui/container";

export function SiteFooter() {
  return (
    <footer className="bg-[var(--obsidian)] py-16 text-[var(--warm-white)]">
      <Container className="grid gap-8 md:grid-cols-3">
        <div><strong>VAULTED</strong><p>Storage &amp; display gear for collectibles.</p></div>
        <nav aria-label="Customer service">
          <Link href="/policies/shipping/">Shipping &amp; Delivery</Link>
          <Link href="/policies/returns/">Returns &amp; Refunds</Link>
          <Link href="/contact/">Contact Us</Link>
        </nav>
        <nav aria-label="Legal">
          <Link href="/policies/">Policy Center</Link>
          <Link href="/policies/privacy/">Privacy Policy</Link>
          <Link href="/privacy-choices/">Your Privacy Choices</Link>
          <Link href="/policies/accessibility/">Accessibility</Link>
        </nav>
      </Container>
    </footer>
  );
}
```

- [ ] **Step 3: Wire the shell into the root layout**

```tsx
<body>
  <a className="skip-link" href="#main-content">Skip to main content</a>
  <SiteHeader />
  <div id="main-content" tabIndex={-1}>{children}</div>
  <SiteFooter />
</body>
```

Run: `npm test -- tests/unit/site-shell.test.tsx && npm run build`
Expected: PASS and static build exits 0.

- [ ] **Step 4: Commit**

```powershell
git add app/layout.tsx src/components/layout tests/unit/site-shell.test.tsx
git commit -m "feat: add vaulted application shell"
```

