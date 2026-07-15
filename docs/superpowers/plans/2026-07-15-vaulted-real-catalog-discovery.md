# VAULTED Real Catalog Discovery Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the generated product-media path with a robots-aware, source-audited discovery pipeline that finds real collectible-protection products across official manufacturer and authorized distributor sites, extracts factual SKU/specification/variant data, and refuses publication until product-media rights are documented.

**Architecture:** Search engines and manual research identify candidate official domains; the repository stores only an allowlisted source registry. The crawler reads robots rules and sitemaps, fetches at one request at a time per origin, parses JSON-LD and reviewed HTML, normalizes complete factual records, deduplicates them, and exports a research catalog separate from the runtime storefront catalog. Remote image URLs are recorded for rights review but are not downloaded, hotlinked, watermark-removed, or published until the source has approved media use.

**Tech Stack:** Node.js 24, TypeScript 6.0.3, Zod 4.4.3, Cheerio 1.2.0, fast-xml-parser 5.10.0, Vitest 4.1.10, Next.js static export.

## Global Constraints

- Discovery is broad, but ingestion is limited to public pages on configured official manufacturer, brand, or authorized distributor domains.
- Never bypass authentication, CAPTCHA, bot protection, rate limits, paywalls, or access controls.
- Fetch and obey `robots.txt`; reject disallowed product URLs before sending a request.
- Use one in-flight request per origin and a minimum 2,000 ms delay; honor a larger crawl delay when published.
- Do not crawl checkout, cart, account, search-result, review, recommendation, or customer-photo routes.
- Capture only factual product data: brand, title, SKU/MPN, price, currency, variants, dimensions, material, capacity, compatibility, availability, source URL, and verification time.
- Require two-stage relevance: a product URL must pass a category-specific discovery allowlist, then the parsed product must pass a category/type/compatibility classifier before it can enter the research catalog.
- The only accepted product types are: trading-card soft sleeves, rigid top loaders, single-card magnetic holders; graded-card slab boxes/cases/stands; card or toploader pocket binders; comic bags/boards/rigid holders/storage; and coin/stamp albums/pages/capsules/holders.
- Reject generic storage, office, photo, poster, magazine, record, tablet, phone, apparel, playmat, dice, deck-box, game-accessory, and memorabilia products unless the complete factual specification unambiguously matches one of the accepted types above. Ambiguous relevance is a rejection, not a best guess.
- Reject blind boxes, random packs, booster packs, cards, comics, coins, stamps, breaks, raffles, mystery products, and any product whose primary purpose is not protection, storage, or display.
- Reject sealed-pack/booster-pack holders and licensed-art binders even though they are protective accessories, because they directly promote random-pack products or licensed collectible artwork outside VAULTED's protection-only positioning.
- Unknown/TBD critical specifications block normalization; do not infer dimensions, materials, UV claims, compatibility, inventory, or price.
- Record remote product-image URLs and dimensions for review, but do not download or publish them unless the source record contains approved commercial-media evidence.
- Generated concept images and products may remain only as test fixtures; they are not eligible for the real production catalog.
- A production storefront export requires at least ten fact-complete products spanning all five canonical categories and approved local media for every record.

---

## File Map

- `data/catalog/source-registry.json`: allowlisted official sources and crawl policy.
- `src/catalog/research-schema.ts`: source, discovery hit, raw product, normalized research product, and report schemas.
- `scripts/catalog/discovery/robots.ts`: robots parsing and path authorization.
- `scripts/catalog/discovery/fetcher.ts`: rate-limited allowlisted HTTP client.
- `scripts/catalog/discovery/sitemap.ts`: recursive sitemap URL discovery.
- `scripts/catalog/discovery/json-ld.ts`: Product JSON-LD extraction.
- `scripts/catalog/discovery/html-product.ts`: reviewed HTML/meta/specification extraction.
- `scripts/catalog/discovery/normalize.ts`: category mapping, completeness validation, prohibited-product rejection, and deduplication.
- `scripts/catalog/discovery/run.ts`: deterministic CLI orchestration.
- `data/catalog/research-candidates.json`: real factual candidates, including rejected records and reasons.
- `docs/catalog-sources/real-catalog-report.md`: human-readable source and rights audit.

### Task 1: Remove generated storefront media and define the research boundary

**Files:**
- Revert: commit `cdb89df05df4dbf9dbb7f7a592d19f313c724e40`
- Create: `src/catalog/research-schema.ts`
- Create: `data/catalog/source-registry.json`
- Create: `tests/unit/catalog-research-schema.test.ts`
- Modify: `package.json`
- Modify: `package-lock.json`

**Interfaces:**
- Produces: `sourceRegistrySchema`, `rawDiscoveredProductSchema`, `researchProductSchema`, `ResearchProduct`, `SourceRegistryEntry`.

- [ ] **Step 1: Remove the generated media from the final tree**

Run:

```powershell
git revert --no-edit cdb89df05df4dbf9dbb7f7a592d19f313c724e40
```

Expected: the 16 generated WebPs and generated-media manifest are absent at `HEAD`; the historical commit remains recoverable.

- [ ] **Step 2: Add exact parser dependencies**

Add `"cheerio": "1.2.0"` and `"fast-xml-parser": "5.10.0"` to `devDependencies`, then run `npm install`.

- [ ] **Step 3: Write the failing research-schema test**

```ts
import { sourceRegistrySchema } from "@/src/catalog/research-schema";

it("rejects a source without explicit media rights status", () => {
  const result = sourceRegistrySchema.safeParse([{ id: "bad", origin: "https://example.com" }]);
  expect(result.success).toBe(false);
});
```

Run: `npm test -- tests/unit/catalog-research-schema.test.ts`
Expected: FAIL because `research-schema.ts` does not exist.

- [ ] **Step 4: Implement fail-closed research schemas**

```ts
import { z } from "zod";
import { categorySchema } from "./product-schema";

const httpsUrl = z.url().refine((value) => value.startsWith("https://"));
const known = z.string().trim().min(1).refine((value) => !/^(unknown|n\/?a|tbd|pending|unspecified)$/i.test(value));

export const sourceRegistryEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  origin: httpsUrl,
  kind: z.enum(["manufacturer", "brand", "authorized-distributor"]),
  trustTier: z.enum(["primary", "secondary"]),
  robotsUrl: httpsUrl,
  sitemapUrls: z.array(httpsUrl).min(1),
  productPathPatterns: z.array(z.string().min(2)).min(1),
  crawlDelayMs: z.number().int().min(2000),
  mediaRights: z.object({
    status: z.enum(["pending", "approved", "denied"]),
    evidence: z.string().trim().min(8).optional(),
  }),
  enabled: z.boolean(),
}).superRefine((source, context) => {
  if (source.mediaRights.status === "approved" && !source.mediaRights.evidence) {
    context.addIssue({ code: "custom", path: ["mediaRights", "evidence"], message: "Approved media requires evidence" });
  }
});

export const sourceRegistrySchema = z.array(sourceRegistryEntrySchema).min(1);

export const rawDiscoveredProductSchema = z.object({
  sourceId: z.string().min(1),
  sourceUrl: httpsUrl,
  brand: known,
  title: known,
  sku: known,
  price: z.object({ amount: z.number().int().nonnegative(), currency: z.literal("USD") }).nullable(),
  availability: z.enum(["in-stock", "low-stock", "out-of-stock", "unknown"]),
  description: z.string().trim(),
  specs: z.record(z.string(), z.string()),
  variants: z.array(z.object({ sku: known, title: known, options: z.record(z.string(), z.string()) })),
  remoteMedia: z.array(z.object({ url: httpsUrl, width: z.number().int().positive().nullable(), height: z.number().int().positive().nullable() })),
  fetchedAt: z.iso.datetime(),
});

export const researchProductSchema = rawDiscoveredProductSchema.extend({
  category: categorySchema,
  materials: z.array(known).min(1),
  dimensionsText: known,
  capacity: known,
  compatibility: z.array(known).min(1),
  publishable: z.boolean(),
  rejectionReasons: z.array(z.string()),
});

export type SourceRegistryEntry = z.infer<typeof sourceRegistryEntrySchema>;
export type ResearchProduct = z.infer<typeof researchProductSchema>;
```

- [ ] **Step 5: Seed verified official domains with media disabled**

Create registry entries for `bcwsupplies.com`, `ultrapro.com`, `lighthouse.us`, `us.vaultx.com`, `gamegenic.com`, `cardboardgold.com`, and `topps.com`. Use only their HTTPS origins, robots URL, published sitemap URL, a 2,000 ms or larger crawl delay, `mediaRights.status: "pending"`, and `enabled: true` only after the robots/sitemap preflight succeeds.

Run: `npm test -- tests/unit/catalog-research-schema.test.ts && npm run typecheck`
Expected: PASS.

- [ ] **Step 6: Commit**

```powershell
git add package.json package-lock.json src/catalog/research-schema.ts data/catalog/source-registry.json tests/unit/catalog-research-schema.test.ts
git commit -m "feat: define real catalog research boundary"
```

### Task 2: Add robots-aware sitemap discovery

**Files:**
- Create: `scripts/catalog/discovery/robots.ts`
- Create: `scripts/catalog/discovery/sitemap.ts`
- Create: `scripts/catalog/discovery/fetcher.ts`
- Create: `tests/unit/catalog-discovery-fetcher.test.ts`

**Interfaces:**
- Produces: `parseRobots`, `isAllowedByRobots`, `createDiscoveryFetcher`, `discoverProductUrls`.

- [ ] **Step 1: Write failing local-fixture tests**

Test that `/products/holder` is allowed, `/checkout/` and `/account/` are rejected, cross-origin redirects fail, encoded traversal fails, a published crawl delay raises the effective delay, sitemap indexes recurse only within the configured origin, and duplicate product URLs collapse deterministically.

Run: `npm test -- tests/unit/catalog-discovery-fetcher.test.ts`
Expected: FAIL because the discovery modules do not exist.

- [ ] **Step 2: Implement the robots decision**

`parseRobots(text, userAgent)` must select the most specific matching group, retain `Allow`, `Disallow`, `Crawl-delay`, and `Sitemap`, and apply longest-path precedence. An empty `Disallow` allows the path. Query strings must be included when a robots rule contains `?`.

- [ ] **Step 3: Implement the allowlisted fetcher**

```ts
export type DiscoveryFetcher = {
  text(url: URL): Promise<string>;
};

export function createDiscoveryFetcher(source: SourceRegistryEntry, robots: RobotsPolicy): DiscoveryFetcher {
  let nextAt = 0;
  const delay = Math.max(source.crawlDelayMs, robots.crawlDelayMs ?? 0);
  return {
    async text(url) {
      if (url.origin !== source.origin) throw new Error("Cross-origin discovery URL rejected");
      if (!isAllowedByRobots(robots, url)) throw new Error("robots.txt disallows URL");
      const wait = Math.max(0, nextAt - Date.now());
      if (wait) await new Promise((resolve) => setTimeout(resolve, wait));
      const response = await fetch(url, { redirect: "manual", headers: { "User-Agent": "VAULTED-CatalogResearch/1.0" } });
      nextAt = Date.now() + delay;
      if (response.status >= 300 && response.status < 400) throw new Error("Redirect requires explicit review");
      if (!response.ok) throw new Error(`Fetch failed: ${response.status}`);
      return response.text();
    },
  };
}
```

- [ ] **Step 4: Parse sitemaps and filter product paths**

Use `XMLParser` from `fast-xml-parser`. Recurse through same-origin sitemap indexes to a maximum depth of 3, cap discovery at 2,000 URLs per source, accept only URLs matching the source's reviewed product-path patterns, sort by URL, and write no files in this module.

Run: `npm test -- tests/unit/catalog-discovery-fetcher.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```powershell
git add scripts/catalog/discovery tests/unit/catalog-discovery-fetcher.test.ts
git commit -m "feat: add robots aware product discovery"
```

### Task 3: Parse real product pages without copying marketing content

**Files:**
- Create: `scripts/catalog/discovery/json-ld.ts`
- Create: `scripts/catalog/discovery/html-product.ts`
- Create: `tests/fixtures/catalog-discovery/shopify-product.html`
- Create: `tests/fixtures/catalog-discovery/magento-product.html`
- Create: `tests/unit/catalog-discovery-parser.test.ts`

**Interfaces:**
- Produces: `extractProductJsonLd`, `parseProductPage`.

- [ ] **Step 1: Add owned HTML fixtures and failing tests**

Fixtures must be invented, contain no copied marketing prose or images, and cover: Shopify Product JSON-LD with two variants; Magento Product JSON-LD plus SKU/spec table; missing SKU; multiple non-Product JSON-LD blocks; malformed JSON; and customer-review markup that must be ignored.

Run: `npm test -- tests/unit/catalog-discovery-parser.test.ts`
Expected: FAIL because parser modules do not exist.

- [ ] **Step 2: Extract Product JSON-LD safely**

Use Cheerio to select `script[type="application/ld+json"]`, parse each block, flatten `@graph`, retain only objects whose `@type` includes `Product`, and reject pages with no SKU/MPN. Extract factual fields only; never copy reviews, testimonials, FAQs, or customer photos.

- [ ] **Step 3: Merge reviewed specification tables**

Read `meta[property="og:product:price:amount"]`, `meta[property="product:price:currency"]`, `[itemprop="sku"]`, and rows under a reviewed specification container. Normalize whitespace and preserve label/value pairs in `specs`; do not treat free-form marketing paragraphs as specifications.

Run: `npm test -- tests/unit/catalog-discovery-parser.test.ts`
Expected: PASS.

- [ ] **Step 4: Commit**

```powershell
git add scripts/catalog/discovery/json-ld.ts scripts/catalog/discovery/html-product.ts tests/fixtures/catalog-discovery tests/unit/catalog-discovery-parser.test.ts
git commit -m "feat: parse factual product pages"
```

### Task 4: Normalize, classify, reject prohibited products, and deduplicate

**Files:**
- Create: `scripts/catalog/discovery/category-map.ts`
- Create: `scripts/catalog/discovery/normalize.ts`
- Create: `tests/unit/catalog-discovery-normalize.test.ts`

**Interfaces:**
- Produces: `normalizeResearchProduct`, `deduplicateResearchProducts`.

- [ ] **Step 1: Write failing normalization tests**

Cover all five canonical categories plus rejection of actual cards, comics, coins, stamps, booster/random/mystery products, breaks/raffles, licensed-art binders, missing SKU, unknown material, missing dimensions, missing capacity, non-USD prices, and duplicate brand+SKU/source URL. Verify source priority chooses primary manufacturer facts over a distributor duplicate without merging unsupported claims.

Also cover false-positive titles from broad suppliers: tablet sleeves, record sleeves, photo pages, generic storage boxes, deck boxes, playmats, dice cases, apparel, poster toploaders, magazine bags, booster-pack holders, and generic binders without explicit card-pocket compatibility must all be rejected.

Run: `npm test -- tests/unit/catalog-discovery-normalize.test.ts`
Expected: FAIL because normalization does not exist.

- [ ] **Step 2: Implement deterministic classification and rejection**

Use explicit reviewed allowlists and denylists. Match prohibited terms before category terms. Classification requires both an accepted product type and category-specific compatibility evidence; a generic keyword such as `card`, `holder`, `binder`, or `storage` is never sufficient by itself. Assign a category only when one deterministic rule matches; zero or multiple category matches produce `not-strongly-related`. A record becomes `publishable: true` only when factual fields are complete **and** its source has `mediaRights.status: "approved"`; otherwise retain it in the research export with a concrete rejection reason such as `media-rights-pending`.

- [ ] **Step 3: Implement deduplication**

Deduplicate in this order: normalized brand+SKU, canonical source URL, then exact brand+title. Prefer `manufacturer` over `brand` over `authorized-distributor`, then the most recently fetched complete record. Never average prices or combine dimensions from different pages.

Run: `npm test -- tests/unit/catalog-discovery-normalize.test.ts`
Expected: PASS.

- [ ] **Step 4: Commit**

```powershell
git add scripts/catalog/discovery/category-map.ts scripts/catalog/discovery/normalize.ts tests/unit/catalog-discovery-normalize.test.ts
git commit -m "feat: normalize real collectible protection products"
```

### Task 5: Run multi-source discovery and export an auditable research catalog

**Files:**
- Create: `scripts/catalog/discovery/run.ts`
- Generate: `data/catalog/research-candidates.json`
- Generate: `docs/catalog-sources/real-catalog-report.md`
- Create: `tests/unit/catalog-discovery-export.test.ts`
- Modify: `package.json`

**Interfaces:**
- Produces: CLI `catalog:discover`; deterministic research JSON and source report.

- [ ] **Step 1: Add a failing deterministic-export test**

Test two differently ordered raw inputs and require byte-identical sorted JSON, identical rejection summaries, no duplicate source URLs/SKUs, and a report table containing source domain, category, SKU, factual completeness, media-rights status, and last verification time.

- [ ] **Step 2: Implement the CLI**

Add `"catalog:discover": "tsx scripts/catalog/discovery/run.ts"`. The CLI accepts only `--source <configured-id>` repeated one or more times, plus `--max-products <1..500>`. It must reject arbitrary origins. Fetch each enabled source sequentially, write atomically through a sibling temporary file, sort by category/brand/SKU/source URL, and retain both accepted research records and rejected records with reasons.

- [ ] **Step 3: Run official-source discovery**

Run sources sequentially. Start with BCW, Ultra PRO, LIGHTHOUSE, Vault X, Gamegenic, Cardboard Gold, and Topps supplies after their robots and sitemap preflight passes. Stop a source on repeated 403/429 responses; do not rotate identities or evade the block.

Run:

```powershell
npm run catalog:discover -- --source bcw --source ultra-pro --source lighthouse --source vault-x --source gamegenic --source cardboard-gold --source topps-supplies --max-products 300
```

Expected: the export contains real source URLs and factual SKUs, no prohibited products, no downloaded media, and every media-rights-pending record remains non-publishable.

- [ ] **Step 4: Verify and commit**

Run: `npm test -- tests/unit/catalog-discovery-export.test.ts && npm run typecheck && npm run lint && npm run build`
Expected: PASS; the static storefront still uses no research record whose media rights are pending.

```powershell
git add package.json scripts/catalog/discovery/run.ts data/catalog/research-candidates.json docs/catalog-sources/real-catalog-report.md tests/unit/catalog-discovery-export.test.ts
git commit -m "feat: export audited real product research"
```

### Task 6: Gate the runtime catalog on real product and media approval

**Files:**
- Create: `scripts/catalog/publish-real-catalog.ts`
- Create: `data/catalog/media-rights.json`
- Modify: `src/data/catalog.ts`
- Modify: `package.json`
- Create: `tests/unit/catalog-real-publish.test.ts`

**Interfaces:**
- Produces: CLI `catalog:publish-real`; approved real `src/data/catalog.generated.json` only when all gates pass.

- [ ] **Step 1: Write the failing publication-gate test**

Require publication to fail when any selected record has pending media rights, remote-only media, missing local image hash/dimensions/alt, incomplete factual specs, a prohibited category, duplicate SKU, or fewer than ten products/all five categories.

- [ ] **Step 2: Implement fail-closed publication**

`media-rights.json` maps source image URL to local file, SHA-256, width, height, alt text, rights status, evidence, and reviewer. `catalog:publish-real` accepts only explicitly selected research-record IDs, revalidates current source facts, maps approved local media into canonical `Product` records, runs `catalogSchema`, and writes through an atomic temporary file. It must never download images itself.

- [ ] **Step 3: Keep production blocked until rights evidence exists**

Run: `npm run catalog:publish-real`
Expected now: non-zero exit with `No ten-product, five-category set has approved local media rights`. This is the correct state until supplier/manufacturer media permission is provided.

- [ ] **Step 4: Commit the gate, not unapproved products**

```powershell
git add scripts/catalog/publish-real-catalog.ts data/catalog/media-rights.json src/data/catalog.ts package.json tests/unit/catalog-real-publish.test.ts
git commit -m "feat: gate real catalog publication"
```

## Execution Order

Execute Tasks 1–5 immediately. Task 6 implements and verifies the fail-closed gate; the storefront switches from concept fixtures to real products only after at least ten selected records across all five categories have approved local media evidence.
