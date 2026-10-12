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

Generate `public/images/fallbacks/product-neutral.webp` at 1600脳1600 with the same studio background and lighting but only an empty neutral display plinth; no product, collectible, text, logo or watermark.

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

