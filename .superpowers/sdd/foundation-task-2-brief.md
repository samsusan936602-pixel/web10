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

