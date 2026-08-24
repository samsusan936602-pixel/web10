# VAULTED 100-Product Catalog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish at least 20 real, licensed-import protection products in each of VAULTED's five approved categories, for at least 100 products total.

**Architecture:** Keep the existing research -> approved local media -> publish-gate pipeline. Strengthen the publish gate so category minimums are enforced, correct dimension normalization at the publication boundary, add a deterministic media localization command that computes real hashes and dimensions, then expand only from enabled sources with approved source-level media rights.

**Tech Stack:** TypeScript, Node 24 fetch/crypto/fs, Sharp, Zod 4, Vitest, Next.js 16, Playwright.

---

### Task 1: Enforce 20 products per approved category

**Files:**
- Modify: `scripts/catalog/publish-real-catalog.ts`
- Test: `tests/unit/catalog-real-publish.test.ts`

- [ ] **Step 1: Write a failing publish-gate test**

Add a test that supplies 100 otherwise valid products but only 19 in one category and expects `publishRealCatalog` to throw `At least 20 products required for <category>`.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- tests/unit/catalog-real-publish.test.ts`

Expected: FAIL because `PublishOptions.requireAtLeast` does not yet enforce per-category counts.

- [ ] **Step 3: Add the minimum-per-category contract**

Extend the options shape and default CLI gate:

```ts
requireAtLeast: {
  products: number;
  categories: number;
  productsPerCategory: number;
}
```

Count products by category after selection and reject every approved category below the requested minimum. Set CLI defaults to 100 products, 5 categories, and 20 products per category; accept `--min-products-per-category` for isolated tests.

- [ ] **Step 4: Run the focused test and verify GREEN**

Run: `npm test -- tests/unit/catalog-real-publish.test.ts`

Expected: all publish-gate tests pass.

### Task 2: Correct dimension conversion before republishing

**Files:**
- Modify: `scripts/catalog/publish-real-catalog.ts`
- Test: `tests/unit/catalog-real-publish.test.ts`

- [ ] **Step 1: Add failing real-format dimension tests**

Cover these source strings through the public publish function:

```ts
[
  ["330mm × 350mm × 30-45mm", { widthMm: 330, heightMm: 350, depthMm: 30 }],
  ['6-7/8" x 10-1/2"', { widthMm: 175, heightMm: 267, depthMm: 1 }],
  ["8 5/8 x 5 7/8 x 2 1/2'' (225 x 148 x 70 mm)", { widthMm: 225, heightMm: 148, depthMm: 70 }],
]
```

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- tests/unit/catalog-real-publish.test.ts`

Expected: existing numeric-token parsing returns incorrect millimetre values.

- [ ] **Step 3: Implement per-axis parsing**

Prefer an explicit parenthesized metric triplet when present. Otherwise split axes on `x`/`×`, parse decimals, simple fractions, mixed fractions, and ranges, and apply the unit attached to each axis or the shared suffix. Use the lower bound for physical depth ranges and reject ambiguous inputs rather than inventing values.

- [ ] **Step 4: Run focused tests and verify GREEN**

Run: `npm test -- tests/unit/catalog-real-publish.test.ts`

Expected: all dimension and publish-gate tests pass.

### Task 3: Add deterministic approved-media localization

**Files:**
- Create: `scripts/catalog/localize-approved-media.ts`
- Modify: `package.json`
- Test: `tests/unit/catalog-media-localize.test.ts`

- [ ] **Step 1: Write a failing end-to-end localization test**

Use a local HTTP server serving a tiny PNG. Supply one accepted research record and an approved source registry entry, invoke the localization function into a temporary directory, then assert that it writes WebP bytes, a non-placeholder SHA-256, actual width/height, canonical `/media/products/imported/<slug>.webp`, and an approved media-rights entry.

- [ ] **Step 2: Run the focused test and verify RED**

Run: `npm test -- tests/unit/catalog-media-localize.test.ts`

Expected: FAIL because the localizer does not exist.

- [ ] **Step 3: Implement the localizer**

The command must:

```text
read accepted candidates
verify source is enabled and source mediaRights.status is approved
download only the candidate's first recorded HTTPS media URL
reject non-image responses, redirects to non-HTTPS, and oversized payloads
decode and normalize to WebP with Sharp
read actual output dimensions
compute SHA-256 from the final local bytes
write assets and media-rights JSON atomically
preserve existing approved entries when remote URL and hash still match
```

Add `npm run catalog:media` to invoke it. Evidence remains `Manual review approved`, reflecting the user's confirmed source-level authorization.

- [ ] **Step 4: Verify GREEN**

Run: `npm test -- tests/unit/catalog-media-localize.test.ts tests/unit/catalog-media-assets.test.ts`

Expected: localization and catalog media-integrity tests pass.

### Task 4: Expand and normalize approved source coverage

**Files:**
- Modify as evidence requires: `data/catalog/source-registry.json`
- Modify as parser fixtures require: `scripts/catalog/discovery/category-map.ts`
- Modify as parser fixtures require: `scripts/catalog/discovery/html-product.ts`
- Modify as parser fixtures require: `scripts/catalog/discovery/json-ld.ts`
- Test: `tests/unit/catalog-discovery-parser.test.ts`
- Test: `tests/unit/catalog-discovery-normalize.test.ts`

- [ ] **Step 1: Inventory official sitemap coverage**

Use the existing robots-aware sitemap reader for enabled approved sources. Keep the prohibited-product filters and five-category boundary unchanged. Select enough official product URLs to target at least 25 candidates per category so normalization/media failures do not drop coverage below 20.

- [ ] **Step 2: Run discovery without bypassing crawl delays**

Use `npm run catalog:discover -- --source <id> --max-products <n>` or explicit approved `--product-url` arguments. Do not lower configured delays, bypass robots, authenticate, or solve CAPTCHAs.

- [ ] **Step 3: Add parser fixtures before every parser change**

For each new source page shape that is rejected despite having complete published facts, add a representative HTML/JSON-LD fixture test, observe the expected missing-field failure, then implement only the extractor required by that fixture.

- [ ] **Step 4: Verify research coverage**

Read `data/catalog/research-candidates.json` and require at least 20 accepted candidates in each of:

```text
card-protection
graded-storage
binder-systems
comic-protection
coin-stamp-storage
```

No actual collectibles, chance products, blind boxes, random packs, breaks, or prohibited franchises may be accepted.

### Task 5: Localize media and publish the 100+ product catalog

**Files:**
- Modify: `data/catalog/research-candidates.json`
- Modify: `data/catalog/media-rights.json`
- Modify: `docs/catalog-sources/real-catalog-report.md`
- Add: `public/media/products/imported/*.webp`
- Modify: `src/data/catalog.generated.json`

- [ ] **Step 1: Localize approved media**

Run: `npm run catalog:media`

Expected: one local WebP and one real-hash approved media record for every selected accepted candidate.

- [ ] **Step 2: Run media integrity tests**

Run: `npm test -- tests/unit/catalog-media-assets.test.ts`

Expected: all assets exist and every SHA-256 matches final local bytes.

- [ ] **Step 3: Publish through the strengthened gate**

Run: `npm run catalog:publish`

Expected: `Published <N> products across 5 categories`, with `N >= 100` and each category count at least 20.

### Task 6: Remove hard-coded 11-product assumptions and verify storefront scale

**Files:**
- Modify: `tests/unit/catalog-page.test.tsx`
- Modify: `tests/unit/product-detail-page.test.tsx`
- Modify: `tests/unit/product-schema.test.ts`
- Modify if needed: `app/collections/all/page.tsx`
- Modify if needed: `src/components/catalog/product-card.tsx`
- Modify: `tests/e2e/foundation.spec.ts`

- [ ] **Step 1: Write failing scale assertions**

Assert at least 100 licensed-import products, at least 20 products in every approved category, all handles unique, all detail routes resolvable, and no broken media.

- [ ] **Step 2: Run focused tests and verify RED before catalog publication**

Run: `npm test -- tests/unit/catalog-page.test.tsx tests/unit/product-detail-page.test.tsx tests/unit/product-schema.test.ts`

Expected: FAIL against the current 11-product catalog.

- [ ] **Step 3: Adjust only scale-sensitive presentation**

Keep the homepage editorially curated. Ensure the all-products page groups large category sets cleanly and product-card title handling does not cause severe layout jumps; do not render all 100 products in the homepage featured section.

- [ ] **Step 4: Verify focused tests GREEN**

Run the same focused command and expect all tests to pass.

### Task 7: Full verification

**Files:**
- Verify only; no new production scope.

- [ ] Run `npm run lint`.
- [ ] Run `npm run typecheck`.
- [ ] Run `npm test` and record the exact test count.
- [ ] Run `npm run build` and verify all product detail paths statically generate.
- [ ] Run `npm run test:e2e` on the configured port 3100; do not use or terminate port 3000.
- [ ] Run `npm audit --offline --audit-level=high`.
- [ ] Run `git diff --check` and report remaining risks.

No commit, push, or pull request is included because the user explicitly prohibited those actions without a separate request.
