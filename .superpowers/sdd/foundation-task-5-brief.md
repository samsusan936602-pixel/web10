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

