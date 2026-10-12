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

