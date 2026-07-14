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

### Task 1: Scaffold the static application and test harness

**Files:**
- Create: `package.json`
- Create: `next.config.ts`
- Create: `tsconfig.json`
- Create: `eslint.config.mjs`
- Create: `postcss.config.mjs`
- Create: `vitest.config.ts`
- Create: `tests/setup.ts`
- Create: `app/layout.tsx`
- Create: `app/page.tsx`
- Create: `tests/unit/app-shell.test.tsx`

**Interfaces:**
- Produces: `npm run dev`, `npm run build`, `npm run lint`, `npm run typecheck`, `npm run test` and `npm run qa`.

- [ ] **Step 1: Create the pinned package manifest**

```json
{
  "name": "vaulted-storefront",
  "version": "0.1.0",
  "private": true,
  "engines": { "node": ">=24 <25", "npm": ">=11 <12" },
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "lint": "eslint .",
    "typecheck": "tsc --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "qa": "npm run lint && npm run typecheck && npm run test && npm run build && npm run test:e2e"
  },
  "dependencies": {
    "@fontsource/instrument-serif": "5.2.8",
    "@fontsource-variable/manrope": "5.2.8",
    "lucide-react": "1.24.0",
    "motion": "12.42.2",
    "next": "16.2.10",
    "react": "19.2.7",
    "react-dom": "19.2.7",
    "zod": "4.4.3",
    "zustand": "5.0.14"
  },
  "devDependencies": {
    "@axe-core/playwright": "4.12.1",
    "@playwright/test": "1.61.1",
    "@tailwindcss/postcss": "4.3.2",
    "@testing-library/jest-dom": "6.9.1",
    "@testing-library/react": "16.3.2",
    "@testing-library/user-event": "14.6.1",
    "@types/node": "26.1.1",
    "@types/react": "19.2.17",
    "@types/react-dom": "19.2.3",
    "eslint": "10.7.0",
    "eslint-config-next": "16.2.10",
    "jsdom": "29.1.1",
    "postcss": "8.5.19",
    "prettier": "3.9.5",
    "prettier-plugin-tailwindcss": "0.8.0",
    "tailwindcss": "4.3.2",
    "typescript": "7.0.2",
    "vitest": "4.1.10"
  }
}
```

Run: `npm install`
Expected: `package-lock.json` is created with no peer-dependency error.

- [ ] **Step 2: Create static-export and TypeScript configuration**

```ts
// next.config.ts
import type { NextConfig } from "next";

const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
};

export default config;
```

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": false,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules", "out"]
}
```

```js
// eslint.config.mjs
import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypeScript from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTypeScript,
  globalIgnores([".next/**", "out/**", "coverage/**"]),
]);
```

```js
// postcss.config.mjs
export default { plugins: { "@tailwindcss/postcss": {} } };
```

- [ ] **Step 3: Write the failing root-layout test**

```tsx
// tests/unit/app-shell.test.tsx
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

it("renders the approved brand and positioning", () => {
  render(<HomePage />);
  expect(screen.getByRole("heading", { name: /protect what matters/i })).toBeVisible();
  expect(screen.getByText(/protection gear only/i)).toBeVisible();
});
```

```ts
// tests/setup.ts
import "@testing-library/jest-dom/vitest";
```

```ts
// vitest.config.ts
import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  test: { environment: "jsdom", setupFiles: ["./tests/setup.ts"] },
  resolve: { alias: { "@": path.resolve(__dirname, ".") } },
});
```

Run: `npm test -- tests/unit/app-shell.test.tsx`
Expected: FAIL because `app/page.tsx` does not exist.

- [ ] **Step 4: Implement the minimal static root**

```tsx
// app/layout.tsx
import "@fontsource/instrument-serif";
import "@fontsource-variable/manrope";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "VAULTED", template: "%s | VAULTED" },
  description: "Storage and display gear for cards, comics and collectibles.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
```

```tsx
// app/page.tsx
export default function HomePage() {
  return (
    <main>
      <h1>PROTECT WHAT MATTERS.</h1>
      <p>Storage &amp; display gear for cards, comics &amp; collectibles.</p>
      <p>Protection gear only. No random packs.</p>
    </main>
  );
}
```

Run: `npm test -- tests/unit/app-shell.test.tsx`
Expected: PASS.

- [ ] **Step 5: Verify build and commit**

Run: `npm run typecheck && npm run lint && npm run build`
Expected: all commands exit 0 and `out/index.html` exists.

```powershell
git add package.json package-lock.json next.config.ts tsconfig.json eslint.config.mjs postcss.config.mjs vitest.config.ts tests app
git commit -m "chore: scaffold vaulted static storefront"
```

### Task 2: Implement design tokens and global styles

**Files:**
- Create: `app/globals.css`
- Create: `src/design/tokens.ts`
- Create: `tests/unit/design-tokens.test.ts`

**Interfaces:**
- Produces: `designTokens` and CSS custom properties used by every later plan.

- [ ] **Step 1: Write the failing token test**

```ts
import { designTokens } from "@/src/design/tokens";

it("locks the approved Obsidian Archive palette", () => {
  expect(designTokens.color).toEqual({
    obsidian: "#0A0B0D",
    graphite: "#15181D",
    warmWhite: "#F5F2EA",
    paperWhite: "#FBFAF6",
    ink: "#16181C",
    ultraviolet: "#7C5CFF",
    icyCyan: "#78E8FF",
    success: "#18794E",
    warning: "#A15C00",
    error: "#B42318",
  });
});
```

Run: `npm test -- tests/unit/design-tokens.test.ts`
Expected: FAIL with module-not-found for `src/design/tokens`.

- [ ] **Step 2: Add the typed tokens**

```ts
export const designTokens = {
  color: {
    obsidian: "#0A0B0D",
    graphite: "#15181D",
    warmWhite: "#F5F2EA",
    paperWhite: "#FBFAF6",
    ink: "#16181C",
    ultraviolet: "#7C5CFF",
    icyCyan: "#78E8FF",
    success: "#18794E",
    warning: "#A15C00",
    error: "#B42318",
  },
  radius: { control: 10, card: 12, panel: 16 },
  content: { max: 1280, canvas: 1440 },
  motion: { fast: 160, normal: 240, slow: 320 },
} as const;
```

- [ ] **Step 3: Add complete global CSS**

```css
@import "tailwindcss";

:root {
  --obsidian: #0a0b0d;
  --graphite: #15181d;
  --warm-white: #f5f2ea;
  --paper-white: #fbfaf6;
  --ink: #16181c;
  --ultraviolet: #7c5cff;
  --icy-cyan: #78e8ff;
  --focus: #7c5cff;
  color-scheme: light dark;
}

* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
body {
  margin: 0;
  background: var(--warm-white);
  color: var(--ink);
  font-family: "Manrope Variable", Inter, Arial, sans-serif;
  text-rendering: optimizeLegibility;
}
h1, h2, .font-display { font-family: "Instrument Serif", Georgia, serif; }
a { color: inherit; text-decoration: none; }
button, input, select, textarea { font: inherit; }
:focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }
.container { width: min(100% - 32px, 1280px); margin-inline: auto; }
.skip-link { position: fixed; left: 16px; top: -64px; z-index: 100; }
.skip-link:focus { top: 16px; }

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    scroll-behavior: auto !important;
    transition-duration: 0.01ms !important;
  }
}
```

Run: `npm test -- tests/unit/design-tokens.test.ts && npm run build`
Expected: PASS and static export succeeds.

- [ ] **Step 4: Commit**

```powershell
git add app/globals.css src/design/tokens.ts tests/unit/design-tokens.test.ts
git commit -m "feat: add obsidian archive design tokens"
```

### Task 3: Build accessible UI primitives

**Files:**
- Create: `src/components/ui/button.tsx`
- Create: `src/components/ui/container.tsx`
- Create: `src/components/ui/price.tsx`
- Create: `src/components/ui/status-message.tsx`
- Create: `tests/unit/ui-primitives.test.tsx`

**Interfaces:**
- Produces: `ButtonProps`, `ContainerProps`, `PriceProps` and `StatusMessageProps`.

- [ ] **Step 1: Write failing behavior tests**

```tsx
import { render, screen } from "@testing-library/react";
import { Button } from "@/src/components/ui/button";
import { Price } from "@/src/components/ui/price";

it("renders a real button and a USD price", () => {
  render(<><Button>Shop now</Button><Price amount={2499} currency="USD" /></>);
  expect(screen.getByRole("button", { name: "Shop now" })).toBeEnabled();
  expect(screen.getByText("$24.99")).toBeVisible();
});
```

Run: `npm test -- tests/unit/ui-primitives.test.tsx`
Expected: FAIL because the UI modules do not exist.

- [ ] **Step 2: Implement the primitives**

```tsx
// src/components/ui/button.tsx
import type { ButtonHTMLAttributes } from "react";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "secondary" | "quiet";
};

export function Button({ tone = "primary", className = "", ...props }: ButtonProps) {
  const tones = {
    primary: "bg-[var(--ultraviolet)] text-white",
    secondary: "border border-current bg-transparent",
    quiet: "bg-transparent underline-offset-4 hover:underline",
  };
  return <button className={"min-h-11 rounded-[10px] px-5 py-3 font-semibold " + tones[tone] + " " + className} {...props} />;
}
```

```tsx
// src/components/ui/container.tsx
import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";

export function Container<T extends ElementType = "div">({
  as, children, className = "", ...props
}: { as?: T; children: ReactNode; className?: string } & Omit<ComponentPropsWithoutRef<T>, "as" | "children">) {
  const Tag = as ?? "div";
  return <Tag className={"container " + className} {...props}>{children}</Tag>;
}
```

```tsx
// src/components/ui/price.tsx
export function Price({ amount, currency }: { amount: number; currency: "USD" }) {
  return <span>{new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount / 100)}</span>;
}
```

```tsx
// src/components/ui/status-message.tsx
export function StatusMessage({ children, tone = "info" }: {
  children: React.ReactNode;
  tone?: "info" | "success" | "warning" | "error";
}) {
  return <div role={tone === "error" ? "alert" : "status"} data-tone={tone}>{children}</div>;
}
```

Run: `npm test -- tests/unit/ui-primitives.test.tsx`
Expected: PASS.

- [ ] **Step 3: Commit**

```powershell
git add src/components/ui tests/unit/ui-primitives.test.tsx
git commit -m "feat: add accessible ui primitives"
```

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

### Task 5: Define replaceable domain contracts and safe storage

**Files:**
- Create: `src/domain/contracts.ts`
- Create: `src/lib/browser-storage.ts`
- Create: `tests/unit/browser-storage.test.ts`

**Interfaces:**
- Produces: `CatalogRepository`, `CartGateway`, `AuthGateway`, `CheckoutGateway`, `ConsentGateway`, `BrowserStorage`.

- [ ] **Step 1: Write the failing storage test**

```ts
import { createBrowserStorage } from "@/src/lib/browser-storage";

it("falls back to memory when localStorage throws", () => {
  const broken = { getItem: () => { throw new Error("blocked"); }, setItem: () => { throw new Error("blocked"); }, removeItem: () => {} } as Storage;
  const storage = createBrowserStorage(broken);
  storage.set("cart", { lines: 1 });
  expect(storage.get("cart")).toEqual({ lines: 1 });
  expect(storage.isPersistent()).toBe(false);
});
```

Run: `npm test -- tests/unit/browser-storage.test.ts`
Expected: FAIL because `createBrowserStorage` does not exist.

- [ ] **Step 2: Add exact cross-plan contracts**

```ts
// src/domain/contracts.ts
export type Money = { amount: number; currency: "USD" };
export type CatalogQuery = { category?: string; search?: string; filters?: Record<string, string[]>; sort?: string };
export type CatalogResult<TProduct = unknown> = { products: TProduct[]; total: number };

export interface CatalogRepository<TProduct = unknown> {
  list(query: CatalogQuery): Promise<CatalogResult<TProduct>>;
  getByHandle(handle: string): Promise<TProduct | null>;
  getFeatured(limit: number): Promise<TProduct[]>;
}
export interface CartGateway<TCart = unknown> {
  read(): Promise<TCart>;
  add(variantId: string, quantity: number): Promise<TCart>;
  update(lineId: string, quantity: number): Promise<TCart>;
  remove(lineId: string): Promise<TCart>;
  clear(): Promise<TCart>;
}
export interface AuthGateway<TSession = unknown> {
  session(): Promise<TSession | null>;
  register(email: string, password: string): Promise<TSession>;
  login(email: string, password: string): Promise<TSession>;
  logout(): Promise<void>;
}
export interface CheckoutGateway<TDraft = unknown, TReceipt = unknown> {
  save(draft: TDraft): Promise<TDraft>;
  submitDemo(draft: TDraft): Promise<TReceipt>;
}
export interface ConsentGateway<TConsent = unknown> {
  read(): Promise<TConsent>;
  save(consent: TConsent): Promise<TConsent>;
  globalPrivacyControl(): boolean;
}
```

- [ ] **Step 3: Implement safe browser storage**

```ts
export interface BrowserStorage {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
  isPersistent(): boolean;
}

export function createBrowserStorage(primary?: Storage): BrowserStorage {
  const memory = new Map<string, string>();
  let persistent = primary !== undefined;
  const readRaw = (key: string) => {
    try { return primary?.getItem(key) ?? memory.get(key) ?? null; }
    catch { persistent = false; return memory.get(key) ?? null; }
  };
  return {
    get<T>(key: string) {
      const value = readRaw(key);
      if (value === null) return null;
      try { return JSON.parse(value) as T; } catch { return null; }
    },
    set<T>(key: string, value: T) {
      const serialized = JSON.stringify(value);
      memory.set(key, serialized);
      try { primary?.setItem(key, serialized); } catch { persistent = false; return; }
    },
    remove(key: string) {
      memory.delete(key);
      try { primary?.removeItem(key); } catch { persistent = false; return; }
    },
    isPersistent() { return persistent; },
  };
}
```

Run: `npm test -- tests/unit/browser-storage.test.ts && npm run typecheck`
Expected: PASS.

- [ ] **Step 4: Commit**

```powershell
git add src/domain/contracts.ts src/lib/browser-storage.ts tests/unit/browser-storage.test.ts
git commit -m "feat: define storefront adapter contracts"
```

### Task 6: Add baseline browser verification

**Files:**
- Create: `playwright.config.ts`
- Create: `tests/e2e/foundation.spec.ts`

**Interfaces:**
- Produces: a Playwright web server using `npm run dev` and baseline route checks.

- [ ] **Step 1: Add Playwright configuration and a failing test**

```ts
// playwright.config.ts
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  use: { baseURL: "http://127.0.0.1:3000", trace: "retain-on-failure" },
  webServer: { command: "npm run dev", url: "http://127.0.0.1:3000", reuseExistingServer: true },
  projects: [
    { name: "chromium-desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "chromium-mobile", use: { ...devices["Pixel 7"] } }
  ],
});
```

```ts
// tests/e2e/foundation.spec.ts
import { test, expect } from "@playwright/test";

test("renders the static brand shell without horizontal overflow", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: /protect what matters/i })).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth);
  expect(overflow).toBe(false);
});
```

Run: `npx playwright install chromium && npm run test:e2e -- tests/e2e/foundation.spec.ts`
Expected: PASS in desktop and mobile projects.

- [ ] **Step 2: Run the phase quality gate**

Run: `npm run qa`
Expected: every command exits 0 and `git status --short` shows only plan-tracking changes.

- [ ] **Step 3: Commit**

```powershell
git add playwright.config.ts tests/e2e/foundation.spec.ts
git commit -m "test: add foundation browser verification"
```
