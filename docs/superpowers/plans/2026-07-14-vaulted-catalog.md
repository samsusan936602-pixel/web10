# VAULTED Catalog Experience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver validated product data, licensed or generated local media, the Obsidian Archive homepage, collection browsing, search, filters and statically generated product-detail routes.

**Architecture:** Zod owns the canonical product schema and validates generated JSON before Next.js imports it. A local `CatalogRepository<Product>` implements the same contract a future Shopify adapter will implement; routes and components never read JSON directly.

**Tech Stack:** Next.js static export, React, TypeScript, Zod, Tailwind CSS, Vitest, Testing Library and Playwright.

## Global Constraints

- Foundation plan `2026-07-14-vaulted-foundation.md` must be complete.
- Product prices are integer cents and currency is always `USD`.
- Every product has a unique `id`, `handle`, SKU per variant, explicit compatibility, dimensions, materials, media alt text, rights status and verification date.
- Unknown critical specifications block import; do not invent dimensions, protection claims, reviews or inventory.
- All visible images are local, high-resolution and either generated for VAULTED or documented as licensed.
- The home page shows no more than eight featured products and prominently states `Protection gear only. No random packs.`
- The ten initial records are visibly labeled fictional concept products with authored demo specifications and prices; they are UI-development fixtures only and must fail the production catalog gate until replaced by approved inventory.

---

## File Map

- `src/catalog/product-schema.ts`: canonical Zod schema and types.
- `scripts/seed-catalog.ts`: deterministic initial catalog generator.
- `src/data/catalog.generated.json`: validated runtime catalog.
- `src/catalog/local-catalog-repository.ts`: search, filters, sort and lookup.
- `src/catalog/query.ts`: URL query parsing and serialization.
- `src/components/catalog/*`: media, cards, filters, grid and purchase selection.
- `app/collections/*`, `app/search/page.tsx`, `app/products/[handle]/page.tsx`: static routes.

### Task 1: Define and generate the canonical product catalog

**Files:**
- Create: `src/catalog/product-schema.ts`
- Create: `scripts/seed-catalog.ts`
- Create: `src/data/catalog.generated.json`
- Create: `src/data/catalog.ts`
- Create: `tests/unit/product-schema.test.ts`
- Modify: `package.json`

**Interfaces:**
- Produces: `Product`, `ProductVariant`, `ProductCategory`, `productSchema`, `catalogSchema`.

- [ ] **Step 1: Add the catalog generation command**

Add `"catalog:seed": "tsx scripts/seed-catalog.ts"` to `scripts` and `"tsx": "4.23.1"` to `devDependencies` in `package.json`, then run `npm install`.

- [ ] **Step 2: Write the failing schema test**

```ts
import { catalogSchema } from "@/src/catalog/product-schema";

it("rejects a product with no rights status", () => {
  const result = catalogSchema.safeParse([{ id: "bad" }]);
  expect(result.success).toBe(false);
});
```

Run: `npm test -- tests/unit/product-schema.test.ts`
Expected: FAIL because `product-schema.ts` does not exist.

- [ ] **Step 3: Implement the canonical schema**

```ts
import { z } from "zod";

export const categorySchema = z.enum([
  "card-protection",
  "graded-storage",
  "binder-systems",
  "comic-protection",
  "coin-stamp-storage",
]);

const moneySchema = z.object({ amount: z.number().int().min(999).max(9999), currency: z.literal("USD") });
const mediaSchema = z.object({
  src: z.string().regex(/^\/(?:images\/products|media\/products\/imported)\//),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().min(12),
});

export const variantSchema = z.object({
  id: z.string().min(3),
  sku: z.string().min(2).regex(/^\S+$/),
  title: z.string().min(1),
  options: z.record(z.string(), z.string()),
  price: moneySchema,
  compareAtPrice: moneySchema.nullable(),
  inventoryStatus: z.enum(["in-stock", "low-stock", "out-of-stock"]),
  availableQuantity: z.number().int().nonnegative(),
});

export const productSchema = z.object({
  id: z.string().min(3),
  handle: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(3),
  description: z.string().min(30),
  category: categorySchema,
  tags: z.array(z.string()).min(1),
  featured: z.boolean(),
  options: z.array(z.object({ name: z.string(), values: z.array(z.string()).min(1) })),
  variants: z.array(variantSchema).min(1),
  materials: z.array(z.string()).min(1),
  dimensions: z.object({ widthMm: z.number().positive(), heightMm: z.number().positive(), depthMm: z.number().positive() }),
  capacity: z.string().min(1),
  compatibility: z.array(z.string()).min(1),
  protectionFeatures: z.array(z.string()).min(1),
  careInstructions: z.array(z.string()).min(1),
  warnings: z.array(z.string()),
  media: z.array(mediaSchema).min(1),
  sourceMetadata: z.object({
    source: z.string().min(2),
    sourceProductId: z.string().min(1).optional(),
    sourceUrl: z.union([z.url(), z.string().startsWith("internal://")]),
    authorizationEvidence: z.string().min(8).optional(),
  }),
  rightsStatus: z.enum(["owned-generated", "owned-import", "licensed-import"]),
  lastVerifiedAt: z.iso.date(),
}).superRefine((product, context) => {
  const imported = product.rightsStatus === "owned-import" || product.rightsStatus === "licensed-import";
  if (imported && (!product.sourceMetadata.sourceProductId || !product.sourceMetadata.authorizationEvidence || !product.sourceMetadata.sourceUrl.startsWith("https://"))) {
    context.addIssue({ code: "custom", path: ["sourceMetadata"], message: "Imported products require an HTTPS source, source product ID, and authorization evidence" });
  }
  if (imported && product.media.some((item) => !item.src.startsWith("/media/products/imported/"))) {
    context.addIssue({ code: "custom", path: ["media"], message: "Imported products require reviewed local imported media" });
  }
  if (!imported && !product.sourceMetadata.sourceUrl.startsWith("internal://")) {
    context.addIssue({ code: "custom", path: ["sourceMetadata", "sourceUrl"], message: "Generated concepts require an internal source record" });
  }
});

export const catalogSchema = z.array(productSchema).min(10);
export type ProductCategory = z.infer<typeof categorySchema>;
export type ProductVariant = z.infer<typeof variantSchema>;
export type Product = z.infer<typeof productSchema>;
```

- [ ] **Step 4: Create the deterministic seed generator**

```ts
import { writeFileSync, mkdirSync } from "node:fs";
import { catalogSchema, type ProductCategory } from "../src/catalog/product-schema";

const rows: Array<[string, string, ProductCategory, number, string, string]> = [
  ["clearshield-standard-sleeves", "ClearShield Standard Sleeves", "card-protection", 999, "Polypropylene", "100 sleeves"],
  ["rigidvault-top-loaders", "RigidVault Top Loaders", "card-protection", 1499, "Rigid PVC", "25 holders"],
  ["maglock-35-holder", "MagLock 35pt Holder", "card-protection", 1999, "UV-resistant acrylic", "1 holder"],
  ["slab-archive-40", "Slab Archive 40", "graded-storage", 6999, "EVA and polyester", "40 graded cards"],
  ["slab-display-duo", "Slab Display Duo", "graded-storage", 2499, "Powder-coated aluminum", "2 graded cards"],
  ["zipfolio-360", "ZipFolio 360", "binder-systems", 3999, "Acid-free polypropylene", "360 cards"],
  ["folio-nine-pocket", "Folio 9-Pocket Binder", "binder-systems", 2999, "Polypropylene and polyester", "180 cards"],
  ["comic-guard-kit", "Comic Guard Kit", "comic-protection", 1899, "BOPP and buffered board", "25 comics"],
  ["comic-shell-one", "ComicShell One", "comic-protection", 3499, "PETG", "1 comic"],
  ["numis-stamp-archive", "Numis & Stamp Archive", "coin-stamp-storage", 7999, "Archival board and PET", "120 pieces"]
];

const products = rows.map(([handle, title, category, amount, material, capacity], index) => ({
  id: "product-" + String(index + 1).padStart(2, "0"),
  handle,
  title,
  description: title + " provides precise, collector-focused storage with documented materials and compatibility.",
  category,
  tags: [category, "archive-storage"],
  featured: index < 8,
  options: [{ name: "Pack", values: ["Standard"] }],
  variants: [{
    id: "variant-" + String(index + 1).padStart(2, "0"),
    sku: "VLT-" + String(index + 1).padStart(3, "0") + "-STD",
    title: "Standard",
    options: { Pack: "Standard" },
    price: { amount, currency: "USD" as const },
    compareAtPrice: null,
    inventoryStatus: "in-stock" as const,
    availableQuantity: 50,
  }],
  materials: [material],
  dimensions: { widthMm: 100 + index, heightMm: 150 + index, depthMm: 2 + index },
  capacity,
  compatibility: [category.replaceAll("-", " ")],
  protectionFeatures: ["Acid-free contact surfaces"],
  careInstructions: ["Wipe with a clean dry microfiber cloth."],
  warnings: ["Keep away from direct heat."],
  media: [{
    src: "/images/products/" + handle + ".webp",
    width: 1600,
    height: 1600,
    alt: title + " on a neutral studio background",
  }],
  sourceMetadata: { source: "VAULTED generated concept" as const, sourceUrl: "internal://generated" as const },
  rightsStatus: "owned-generated" as const,
  lastVerifiedAt: "2026-07-14",
}));

const catalog = catalogSchema.parse(products);
mkdirSync("src/data", { recursive: true });
writeFileSync("src/data/catalog.generated.json", JSON.stringify(catalog, null, 2) + "\n");
```

Run: `npm run catalog:seed && npm test -- tests/unit/product-schema.test.ts`
Expected: `catalog.generated.json` contains 10 validated products and the test passes.

Create the only runtime JSON boundary:

```ts
// src/data/catalog.ts
import rawCatalog from "./catalog.generated.json";
import { catalogSchema } from "@/src/catalog/product-schema";

export const catalog = catalogSchema.parse(rawCatalog);
```

- [ ] **Step 5: Commit**

```powershell
git add package.json package-lock.json src/catalog/product-schema.ts scripts/seed-catalog.ts src/data/catalog.generated.json src/data/catalog.ts tests/unit/product-schema.test.ts
git commit -m "feat: define validated vaulted catalog"
```

### Task 2: Create owned product and category media

**Files:**
- Create: `public/images/products/*.webp`
- Create: `public/images/categories/*.webp`
- Create: `public/images/fallbacks/product-neutral.webp`
- Create: `docs/assets/product-media-manifest.md`

**Interfaces:**
- Consumes: catalog handles from Task 1.
- Produces: one 1600x1600 product image per product, five 1800x1200 category images, and one neutral fallback image.

- [ ] **Step 1: Generate product images with the built-in image tool**

For each catalog product, use this exact prompt with `PRODUCT_TITLE`, `MATERIAL` and `FILENAME` replaced by that product's Task 1 values:

```text
Use case: product-mockup
Asset type: ecommerce catalog product image
Primary request: a single original PRODUCT_TITLE collectible-protection product, made from MATERIAL
Scene/backdrop: clean warm-white seamless studio background
Style/medium: premium photorealistic product photography
Composition/framing: centered three-quarter view, full object visible, generous padding, square crop
Lighting/mood: controlled softbox lighting with crisp material highlights
Constraints: generic protection product only; no trading card art; no athlete; no grading-company mark; no trademark; no text; no watermark
```

Save each result as `public/images/products/FILENAME.webp` at 1600x1600 or larger. If image generation fails, stop this task; do not substitute CSS art or unlicensed photography.

- [ ] **Step 2: Generate category media**

Create five images using the same prompt, replacing the subject with an arranged group for each category. Save as:

```text
public/images/categories/card-protection.webp
public/images/categories/graded-storage.webp
public/images/categories/binder-systems.webp
public/images/categories/comic-protection.webp
public/images/categories/coin-stamp-storage.webp
```

Generate `public/images/fallbacks/product-neutral.webp` at 1600×1600 with the same studio background and lighting but only an empty neutral display plinth; no product, collectible, text, logo or watermark.

- [ ] **Step 3: Record ownership and inspect media**

```md
# VAULTED Product Media Manifest

- Source: OpenAI built-in image generation
- Created for: VAULTED storefront
- Rights status in catalog: owned-generated
- Required checks: no watermark, no third-party logo, no licensed card art, correct product category, minimum 1600px product edge
```

Open every image with the local image viewer. Reject any result with unreadable pseudo-text, trademarks, cropped products, watermarks or category mismatch; regenerate only the rejected file.

- [ ] **Step 4: Commit**

```powershell
git add public/images/products public/images/categories public/images/fallbacks docs/assets/product-media-manifest.md
git commit -m "feat: add owned vaulted catalog media"
```

### Task 3: Implement the local catalog repository

**Files:**
- Create: `src/catalog/local-catalog-repository.ts`
- Create: `src/catalog/query.ts`
- Create: `tests/unit/local-catalog-repository.test.ts`

**Interfaces:**
- Consumes: `Product`, `CatalogRepository<Product>`, `CatalogQuery`.
- Produces: `localCatalogRepository`, `parseCatalogQuery`, `serializeCatalogQuery`.

- [ ] **Step 1: Write failing repository tests**

```ts
import { localCatalogRepository } from "@/src/catalog/local-catalog-repository";

it("filters by category and sorts by price", async () => {
  const result = await localCatalogRepository.list({ category: "card-protection", sort: "price-asc" });
  expect(result.products.length).toBeGreaterThan(0);
  expect(result.products.every((product) => product.category === "card-protection")).toBe(true);
  expect(result.products.map((product) => product.variants[0].price.amount))
    .toEqual([...result.products].map((product) => product.variants[0].price.amount).sort((a, b) => a - b));
});
```

Run: `npm test -- tests/unit/local-catalog-repository.test.ts`
Expected: FAIL because the repository does not exist.

- [ ] **Step 2: Implement filtering, search and sorting**

```ts
import { catalog } from "@/src/data/catalog";
import type { Product } from "./product-schema";
import type { CatalogQuery, CatalogRepository } from "@/src/domain/contracts";

const price = (product: Product) => product.variants[0].price.amount;

export const localCatalogRepository: CatalogRepository<Product> = {
  async list(query) {
    let products = catalog.filter((product) => !query.category || query.category === "all" || product.category === query.category);
    if (query.search) {
      const needle = query.search.trim().toLowerCase();
      products = products.filter((product) => [product.title, product.description, ...product.tags].join(" ").toLowerCase().includes(needle));
    }
    for (const [key, values] of Object.entries(query.filters ?? {})) {
      if (key === "material") products = products.filter((product) => product.materials.some((item) => values.includes(item)));
      if (key === "inventory") products = products.filter((product) => product.variants.some((item) => values.includes(item.inventoryStatus)));
    }
    products = [...products].sort((a, b) => query.sort === "price-desc"
      ? price(b) - price(a)
      : query.sort === "price-asc"
        ? price(a) - price(b)
        : query.sort === "newest"
          ? b.lastVerifiedAt.localeCompare(a.lastVerifiedAt)
          : a.title.localeCompare(b.title));
    return { products, total: products.length };
  },
  async getByHandle(handle) { return catalog.find((product) => product.handle === handle) ?? null; },
  async getFeatured(limit) { return catalog.filter((product) => product.featured).slice(0, limit); },
};
```

```ts
// src/catalog/query.ts
import type { CatalogQuery } from "@/src/domain/contracts";

export function parseCatalogQuery(params: URLSearchParams): CatalogQuery {
  return {
    search: params.get("q") ?? undefined,
    sort: params.get("sort") ?? "featured",
    filters: {
      material: params.getAll("material"),
      inventory: params.getAll("inventory"),
    },
  };
}

export function serializeCatalogQuery(query: CatalogQuery): string {
  const params = new URLSearchParams();
  if (query.search) params.set("q", query.search);
  if (query.sort && query.sort !== "featured") params.set("sort", query.sort);
  for (const [key, values] of Object.entries(query.filters ?? {})) values.forEach((value) => params.append(key, value));
  return params.toString();
}
```

Run: `npm test -- tests/unit/local-catalog-repository.test.ts && npm run typecheck`
Expected: PASS.

- [ ] **Step 3: Commit**

```powershell
git add src/catalog/local-catalog-repository.ts src/catalog/query.ts tests/unit/local-catalog-repository.test.ts
git commit -m "feat: add local catalog repository"
```

### Task 4: Build the Obsidian Archive homepage

**Files:**
- Create: `src/components/home/hero.tsx`
- Create: `src/components/home/trust-strip.tsx`
- Create: `src/components/home/product-showcase.tsx`
- Create: `src/components/home/category-showcase.tsx`
- Create: `src/components/home/collection-guide.tsx`
- Create: `src/components/home/materials-section.tsx`
- Create: `src/components/home/journal-preview.tsx`
- Create: `src/components/home/newsletter-demo.tsx`
- Create: `src/components/catalog/product-card.tsx`
- Create: `src/components/catalog/product-image.tsx`
- Create: `app/guides/protection/page.tsx`
- Create: `app/journal/page.tsx`
- Modify: `app/page.tsx`
- Test: `tests/unit/homepage.test.tsx`
- Test: `tests/unit/newsletter-demo.test.tsx`
- Test: `tests/unit/product-image.test.tsx`

**Interfaces:**
- Consumes: `localCatalogRepository.getFeatured(8)`, `Product`.
- Produces: static homepage with dark hero and warm-white commerce sections.

- [ ] **Step 1: Write the failing homepage test**

```tsx
import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

it("renders the approved hero, five categories and no random-pack offer", async () => {
  render(await HomePage());
  expect(screen.getByRole("heading", { name: "PROTECT WHAT MATTERS." })).toBeVisible();
  expect(screen.getAllByRole("link", { name: /shop/i }).length).toBeGreaterThan(0);
  expect(screen.getByText("Coin & Stamp Storage")).toBeVisible();
  expect(screen.getByRole("heading", { name: /choose by collectible/i })).toBeVisible();
  expect(screen.getByRole("link", { name: /protection guide/i })).toHaveAttribute("href", "/guides/protection/");
  expect(screen.getByText(/no email will be stored/i)).toBeVisible();
  expect(screen.queryByText(/mystery|random pack|raffle/i)).not.toBeInTheDocument();
});
```

Run: `npm test -- tests/unit/homepage.test.tsx`
Expected: FAIL because homepage sections do not exist.

- [ ] **Step 2: Implement the focused sections**

```tsx
// src/components/home/hero.tsx
import Link from "next/link";
import Image from "next/image";
import { Container } from "@/src/components/ui/container";

export function Hero() {
  return (
    <section className="bg-[var(--obsidian)] py-20 text-[var(--warm-white)] md:py-32">
      <Container className="grid items-center gap-12 md:grid-cols-2">
        <div>
          <p className="mb-5 text-sm uppercase tracking-[0.22em] text-[var(--icy-cyan)]">Archive-grade protection</p>
          <h1 className="text-6xl leading-[0.9] md:text-8xl">PROTECT WHAT MATTERS.</h1>
          <p className="mt-6 max-w-xl text-lg text-white/75">Storage &amp; display gear for cards, comics &amp; collectibles.</p>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link className="rounded-[10px] bg-[var(--ultraviolet)] px-6 py-4 font-semibold" href="/collections/card-protection/">Shop card protection</Link>
            <Link className="rounded-[10px] border border-white/30 px-6 py-4" href="/collections/">Explore storage</Link>
          </div>
        </div>
        <Image src="/images/categories/card-protection.webp" width={1800} height={1200} alt="Clear card protection holders displayed under controlled museum lighting" priority />
      </Container>
    </section>
  );
}
```

Create a page-level notice reading `Demo concept catalog — products, specifications, prices and inventory are illustrative.` Create `TrustStrip` as a four-item semantic list using truthful labels: `Documented materials`, `Fit guidance`, `UV-defense options`, and `Return terms before purchase`; do not publish a 30-day promise until the approved production policy supplies it. Create `ProductShowcase` as a dark museum-like three-product composition using the owned product media, `CategoryShowcase` as five links using the exact category names, and `ProductCard` as an `article` with image, title, price and inventory text. Keep all cards borderless until hover/focus.

Create `CollectionGuide` with five collectible types linked to the matching category, `MaterialsSection` explaining what acid-free, polypropylene, PETG and UV-defense claims mean without promising complete protection, and `JournalPreview` linking to `/journal/`. The guide page contains a responsive comparison table for format, compatible protection type, fit measurement and handling notes. The journal page contains three original on-page primers—sleeve/holder layering, graded-card storage environment and comic-board sizing—so it has no broken article links.

`NewsletterDemo` is a client form with a visible `Email for demo` label and `Preview signup` button. It validates format in memory, transmits and stores nothing, and announces `Demo only — no email was stored or subscribed.` in a polite live region. Add a Testing Library test that enters `collector@example.test`, submits, sees that exact message, and asserts no fetch call occurs.

Create `ProductImage` as a client wrapper around `next/image`. It accepts canonical media plus product title, swaps once to `/images/fallbacks/product-neutral.webp` on `onError`, and changes alt text to `<product title> image unavailable`; prevent an error loop if the fallback itself fails. Use it in every product card and, in Task 6, the product gallery. Add a test that fires the image error and verifies the fallback path and product-named alt text.

- [ ] **Step 3: Compose the page**

```tsx
import { Hero } from "@/src/components/home/hero";
import { TrustStrip } from "@/src/components/home/trust-strip";
import { ProductShowcase } from "@/src/components/home/product-showcase";
import { CategoryShowcase } from "@/src/components/home/category-showcase";
import { CollectionGuide } from "@/src/components/home/collection-guide";
import { MaterialsSection } from "@/src/components/home/materials-section";
import { JournalPreview } from "@/src/components/home/journal-preview";
import { NewsletterDemo } from "@/src/components/home/newsletter-demo";
import { ProductCard } from "@/src/components/catalog/product-card";
import { localCatalogRepository } from "@/src/catalog/local-catalog-repository";
import { Container } from "@/src/components/ui/container";

export default async function HomePage() {
  const products = await localCatalogRepository.getFeatured(8);
  return (
    <main>
      <Hero />
      <ProductShowcase />
      <TrustStrip />
      <CategoryShowcase />
      <CollectionGuide />
      <section className="bg-[var(--paper-white)] py-20">
        <Container>
          <h2 className="text-5xl">Built to preserve.</h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        </Container>
      </section>
      <MaterialsSection />
      <JournalPreview />
      <NewsletterDemo />
    </main>
  );
}
```

Run: `npm test -- tests/unit/homepage.test.tsx tests/unit/newsletter-demo.test.tsx tests/unit/product-image.test.tsx && npm run build`
Expected: tests pass; home, protection guide and journal pages export with no broken internal links.

- [ ] **Step 4: Commit**

```powershell
git add app/page.tsx app/guides/protection app/journal src/components/home src/components/catalog/product-card.tsx src/components/catalog/product-image.tsx tests/unit/homepage.test.tsx tests/unit/newsletter-demo.test.tsx tests/unit/product-image.test.tsx
git commit -m "feat: build vaulted obsidian homepage"
```

### Task 5: Build collections, filtering and search

**Files:**
- Create: `app/collections/page.tsx`
- Create: `app/collections/all/page.tsx`
- Create: `app/collections/[category]/page.tsx`
- Create: `app/search/page.tsx`
- Create: `src/components/catalog/catalog-browser.tsx`
- Create: `src/components/catalog/filter-panel.tsx`
- Test: `tests/unit/catalog-browser.test.tsx`

**Interfaces:**
- Consumes: `parseCatalogQuery`, `serializeCatalogQuery`, `localCatalogRepository.list`.
- Produces: static category routes and client-side URL-synchronized search/filter state.

- [ ] **Step 1: Write a failing query-state test**

```tsx
import { parseCatalogQuery, serializeCatalogQuery } from "@/src/catalog/query";

it("round-trips search, sort and repeated filters", () => {
  const input = new URLSearchParams("q=holder&sort=price-asc&inventory=in-stock&inventory=low-stock");
  const parsed = parseCatalogQuery(input);
  expect(new URLSearchParams(serializeCatalogQuery(parsed)).getAll("inventory")).toEqual(["in-stock", "low-stock"]);
});
```

Run: `npm test -- tests/unit/catalog-browser.test.tsx`
Expected: PASS only after importing the Task 3 query helpers; then add component tests that fail until the browser exists.

- [ ] **Step 2: Implement the reusable browser**

```tsx
"use client";
import { useMemo, useState } from "react";
import type { Product } from "@/src/catalog/product-schema";
import { ProductCard } from "./product-card";

export function CatalogBrowser({ initialProducts, title }: { initialProducts: Product[]; title: string }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("featured");
  const products = useMemo(() => {
    const filtered = initialProducts.filter((product) => product.title.toLowerCase().includes(query.toLowerCase()));
    return [...filtered].sort((a, b) => sort === "price-asc"
      ? a.variants[0].price.amount - b.variants[0].price.amount
      : sort === "price-desc"
        ? b.variants[0].price.amount - a.variants[0].price.amount
        : sort === "newest"
          ? b.lastVerifiedAt.localeCompare(a.lastVerifiedAt)
          : initialProducts.indexOf(a) - initialProducts.indexOf(b));
  }, [initialProducts, query, sort]);
  return (
    <section aria-labelledby="catalog-heading">
      <h1 id="catalog-heading">{title}</h1>
      <label>Search products<input value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      <label>Sort<select value={sort} onChange={(event) => setSort(event.target.value)}>
        <option value="featured">Featured</option><option value="price-asc">Price Low to High</option>
        <option value="price-desc">Price High to Low</option><option value="newest">Newest</option>
      </select></label>
      <p role="status">{products.length} products</p>
      {products.length ? <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">{products.map((product) => <ProductCard key={product.id} product={product} />)}</div>
        : <div><h2>No products found</h2><p>Check the spelling or browse a protection category.</p><button onClick={() => setQuery("")}>Clear search and filters</button><a href="/collections/card-protection/">Popular: Card Protection</a></div>}
    </section>
  );
}
```

Extend this exact component with `FilterPanel` checkboxes for material and inventory, and call `history.replaceState` with `serializeCatalogQuery` whenever query state changes. Do not use a server-only router feature.

- [ ] **Step 3: Implement static collection and search routes**

```tsx
// app/collections/[category]/page.tsx
import { notFound } from "next/navigation";
import { categorySchema } from "@/src/catalog/product-schema";
import { localCatalogRepository } from "@/src/catalog/local-catalog-repository";
import { CatalogBrowser } from "@/src/components/catalog/catalog-browser";

export function generateStaticParams() {
  return categorySchema.options.map((category) => ({ category }));
}

export default async function CategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const category = categorySchema.safeParse((await params).category);
  if (!category.success) notFound();
  const result = await localCatalogRepository.list({ category: category.data });
  return <main className="container py-16"><CatalogBrowser title={category.data.replaceAll("-", " ")} initialProducts={result.products} /></main>;
}
```

Create the explicit all-products route so it is included in the static export:

```tsx
// app/collections/all/page.tsx
import { localCatalogRepository } from "@/src/catalog/local-catalog-repository";
import { CatalogBrowser } from "@/src/components/catalog/catalog-browser";

export default async function AllProductsPage() {
  const result = await localCatalogRepository.list({});
  return <main className="container py-16"><CatalogBrowser title="All protection gear" initialProducts={result.products} /></main>;
}
```

Use the same browser for `/collections/` and `/search/`. Search starts from all products, exposes a persistently labeled `Search products` field, reads the initial `q`, filter and sort values from `window.location.search` after hydration, and updates the URL through `history.replaceState` without a server-only router feature.

Run: `npm test -- tests/unit/catalog-browser.test.tsx && npm run build`
Expected: tests pass; every category plus `out/collections/all/index.html` and `out/search/index.html` exist.

- [ ] **Step 4: Commit**

```powershell
git add app/collections app/search src/components/catalog/catalog-browser.tsx src/components/catalog/filter-panel.tsx tests/unit/catalog-browser.test.tsx
git commit -m "feat: add catalog browsing and search"
```

### Task 6: Build statically generated product detail pages

**Files:**
- Create: `app/products/[handle]/page.tsx`
- Create: `src/components/catalog/product-gallery.tsx`
- Create: `src/components/catalog/product-purchase-panel.tsx`
- Test: `tests/unit/product-detail.test.tsx`

**Interfaces:**
- Consumes: `localCatalogRepository.getByHandle` and canonical `Product`.
- Produces: static product routes and selected variant ID for Plan 3 cart integration.

- [ ] **Step 1: Write the failing detail test**

```tsx
import { render, screen } from "@testing-library/react";
import { ProductPurchasePanel } from "@/src/components/catalog/product-purchase-panel";
import catalog from "@/src/data/catalog.generated.json";
import { catalogSchema } from "@/src/catalog/product-schema";

it("shows price, SKU, specifications and a variant selection", () => {
  const product = catalogSchema.parse(catalog)[0];
  render(<ProductPurchasePanel product={product} />);
  expect(screen.getByText(product.variants[0].sku)).toBeVisible();
  expect(screen.getByText(product.materials[0])).toBeVisible();
  expect(screen.getByRole("button", { name: /add to cart/i })).toBeDisabled();
});
```

Run: `npm test -- tests/unit/product-detail.test.tsx`
Expected: FAIL because the purchase panel does not exist.

- [ ] **Step 2: Implement gallery and purchase panel**

```tsx
"use client";
import { useState } from "react";
import type { Product } from "@/src/catalog/product-schema";
import { Price } from "@/src/components/ui/price";
import { Button } from "@/src/components/ui/button";

export function ProductPurchasePanel({ product }: { product: Product }) {
  const [variantId, setVariantId] = useState(product.variants[0].id);
  const variant = product.variants.find((item) => item.id === variantId) ?? product.variants[0];
  return (
    <section aria-labelledby="product-title">
      <h1 id="product-title">{product.title}</h1>
      <p>SKU: <span>{variant.sku}</span></p>
      <Price {...variant.price} />
      <label>Variant<select value={variantId} onChange={(event) => setVariantId(event.target.value)}>
        {product.variants.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select></label>
      <Button disabled title="Cart integration is completed in the commerce plan">Add to cart</Button>
      <dl><dt>Materials</dt><dd>{product.materials.join(", ")}</dd><dt>Capacity</dt><dd>{product.capacity}</dd></dl>
    </section>
  );
}
```

- [ ] **Step 3: Implement static params and page metadata**

```tsx
import { notFound } from "next/navigation";
import { localCatalogRepository } from "@/src/catalog/local-catalog-repository";
import { ProductGallery } from "@/src/components/catalog/product-gallery";
import { ProductPurchasePanel } from "@/src/components/catalog/product-purchase-panel";

export async function generateStaticParams() {
  const result = await localCatalogRepository.list({});
  return result.products.map((product) => ({ handle: product.handle }));
}

export default async function ProductPage({ params }: { params: Promise<{ handle: string }> }) {
  const product = await localCatalogRepository.getByHandle((await params).handle);
  if (!product) notFound();
  return <main className="container grid gap-12 py-16 md:grid-cols-2"><ProductGallery product={product} /><ProductPurchasePanel product={product} /></main>;
}
```

Run: `npm test -- tests/unit/product-detail.test.tsx && npm run build`
Expected: tests pass and all ten product HTML routes exist.

- [ ] **Step 4: Commit**

```powershell
git add app/products src/components/catalog/product-gallery.tsx src/components/catalog/product-purchase-panel.tsx tests/unit/product-detail.test.tsx
git commit -m "feat: add static product detail pages"
```

### Task 7: Verify the catalog journey end to end

**Files:**
- Create: `tests/e2e/catalog.spec.ts`

**Interfaces:**
- Consumes: homepage, collection, search and product routes.
- Produces: browser-level catalog acceptance coverage.

- [ ] **Step 1: Add the journey test**

```ts
import { test, expect } from "@playwright/test";

test("browses from home to a product through search", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: /shop card protection/i }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("card protection");
  await page.getByLabel("Search products").fill("MagLock");
  await page.getByRole("link", { name: /MagLock 35pt Holder/i }).click();
  await expect(page.getByText(/VLT-003-STD/)).toBeVisible();
  await expect(page.getByText("$19.99")).toBeVisible();
});
```

Run: `npm run test:e2e -- tests/e2e/catalog.spec.ts`
Expected: PASS on desktop and mobile Chromium.

- [ ] **Step 2: Run the phase quality gate and commit**

Run: `npm run qa`
Expected: all commands exit 0.

```powershell
git add tests/e2e/catalog.spec.ts
git commit -m "test: verify vaulted catalog journey"
```
