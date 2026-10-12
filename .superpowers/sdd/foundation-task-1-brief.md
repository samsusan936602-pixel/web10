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

