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
