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

