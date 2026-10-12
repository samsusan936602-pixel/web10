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

