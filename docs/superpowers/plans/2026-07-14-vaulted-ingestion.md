# VAULTED Authorized Catalog Ingestion Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a repeatable command-line pipeline that fetches explicitly authorized product sources, extracts SKU/specification/variant/media records, validates and normalizes them into the canonical VAULTED product schema, and produces local catalog assets plus an audit manifest.

**Architecture:** Source adapters are allowlisted configuration, not arbitrary URLs. Fetching, parsing, normalization, media review and export are separate pure/testable stages. Network tests use local fixtures; a real vendor is enabled only after its domain, crawl permission and image license are documented. The storefront reads only the validated export and never scrapes at browser runtime.

**Tech Stack:** Node.js 24, TypeScript, `tsx` 4.23.1, Zod 4.4.3, Cheerio 1.2.0, Sharp 0.35.3, robots-parser 3.0.1 and Vitest 4.1.10.

## Global Constraints

- Do not implement the earlier request to ignore authorization. Ingest only a first-party catalog, supplier feed, licensed media library or other source with documented permission.
- Do not bypass authentication, paywalls, CAPTCHAs, access controls, robots directives, rate limits or anti-bot protections.
- Do not remove, crop out, obscure or synthesize over watermarks. Reject watermarked media.
- Do not hotlink remote media in the storefront. Download approved media into `public/media/products/imported/` and retain source/rights records.
- Do not use marketplace/customer review photos, trading-card artwork or other third-party collectible images as product merchandising.
- Do not guess missing SKU, dimensions, material, compatibility, pack count, price or variant values. Reject or quarantine incomplete records.
- Limit imported items to card/comic/coin/stamp protection, storage and display gear; reject cards, packs, breaks, blind boxes, raffles and random products.
- Default to a maximum concurrency of 2, at least 1,000 ms between requests per host, finite retry/backoff and an identifying user agent with a monitored contact address.
- A source is disabled by default until `authorization.status` is `approved`, `authorization.evidence` is non-empty and `rights.media` is `licensed` or `owned`.

---

## File Map

- `scripts/catalog/source-schema.ts`: source, authorization and selector schema.
- `scripts/catalog/sources/*.json`: one reviewed source definition per domain.
- `scripts/catalog/fetcher.ts`: robots-aware throttled fetch.
- `scripts/catalog/adapters/*`: JSON-LD and source-specific HTML extraction.
- `scripts/catalog/normalize.ts`: canonical Product mapping and category safety gate.
- `scripts/catalog/media.ts`: approved download, size/hash inspection and quarantine.
- `scripts/catalog/export.ts`: catalog JSON and audit manifest output.
- `scripts/catalog/run.ts`: CLI orchestrator.
- `tests/fixtures/catalog/*`: owned local fixtures only.
- `tests/unit/catalog-ingestion-*.test.ts`: deterministic pipeline tests.

### Task 1: Add ingestion dependencies and a fail-closed source schema

**Files:**
- Modify: `package.json`
- Create: `scripts/catalog/source-schema.ts`
- Create: `scripts/catalog/sources/example-disabled.json`
- Create: `scripts/catalog/sources/fixture-authorized.json`
- Create: `tests/unit/catalog-source-schema.test.ts`

- [ ] **Step 1: Add exact development dependencies and scripts**

Add to `devDependencies`:

```json
{
  "cheerio": "1.2.0",
  "robots-parser": "3.0.1",
  "sharp": "0.35.3",
  "tsx": "4.23.1"
}
```

Add scripts:

```json
{
  "catalog:validate-sources": "tsx scripts/catalog/validate-sources.ts",
  "catalog:ingest": "tsx scripts/catalog/run.ts",
  "catalog:verify": "vitest run tests/unit/catalog-ingestion-*.test.ts"
}
```

Run: `npm install`
Expected: install exits 0 and lockfile pins the declared versions.

- [ ] **Step 2: Write failing authorization tests**

```ts
import { expect, it } from "vitest";
import { sourceSchema } from "@/scripts/catalog/source-schema";

const base = {
  id: "supplier-a",
  enabled: true,
  mode: "live",
  origin: "https://supplier.example",
  productIndexUrls: ["https://supplier.example/protection"],
  adapter: "json-ld",
  authorization: { status: "approved", evidence: "Vendor agreement 2026-07-01" },
  rights: { data: "licensed", media: "licensed" },
  crawl: { minDelayMs: 1000, concurrency: 2, userAgent: "VAULTEDCatalogBot/1.0 (+mailto:catalog@vaulted.example)" },
};

it("rejects enabled sources without approved evidence", () => {
  expect(() => sourceSchema.parse({ ...base, authorization: { status: "pending", evidence: "" } })).toThrow();
});

it("rejects unlicensed media", () => {
  expect(() => sourceSchema.parse({ ...base, rights: { data: "licensed", media: "unknown" } })).toThrow();
});
```

Run: `npm test -- tests/unit/catalog-source-schema.test.ts`
Expected: FAIL because `sourceSchema` does not exist.

- [ ] **Step 3: Implement the fail-closed schema**

```ts
// scripts/catalog/source-schema.ts
import { z } from "zod";

const enabledAuthorization = z.object({
  status: z.literal("approved"),
  evidence: z.string().min(8),
});

export const sourceSchema = z.discriminatedUnion("enabled", [
  z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    enabled: z.literal(true),
    mode: z.enum(["fixture", "live"]),
    maxProducts: z.number().int().positive().optional(),
    origin: z.url().refine((url) => new URL(url).protocol === "https:"),
    productIndexUrls: z.array(z.url()).min(1),
    adapter: z.enum(["json-ld", "supplier-html-v1"]),
    authorization: enabledAuthorization,
    rights: z.object({ data: z.enum(["licensed", "owned"]), media: z.enum(["licensed", "owned"]) }),
    crawl: z.object({
      minDelayMs: z.number().int().min(1000),
      concurrency: z.number().int().min(1).max(2),
      userAgent: z.string().includes("mailto:"),
    }),
  }),
  z.object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    enabled: z.literal(false),
    mode: z.enum(["fixture", "live"]),
    maxProducts: z.number().int().positive().optional(),
    origin: z.url(),
    productIndexUrls: z.array(z.url()),
    adapter: z.enum(["json-ld", "supplier-html-v1"]),
    authorization: z.object({ status: z.enum(["pending", "rejected"]), evidence: z.string() }),
    rights: z.object({ data: z.enum(["unknown", "licensed", "owned"]), media: z.enum(["unknown", "licensed", "owned"]) }),
    crawl: z.object({ minDelayMs: z.number().int().min(1000), concurrency: z.number().int().min(1).max(2), userAgent: z.string().includes("mailto:") }),
  }),
]);

export type CatalogSource = z.infer<typeof sourceSchema>;
export type EnabledCatalogSource = Extract<CatalogSource, { enabled: true }>;
```

Create `example-disabled.json` with `.example` URLs, `enabled: false`, `mode: "live"`, pending authorization and unknown rights. It exists only to document the shape and is never fetched.

Create this fixture-only source so the pipeline can be tested without contacting a website:

```json
{
  "id": "fixture-authorized",
  "enabled": true,
  "mode": "fixture",
  "maxProducts": 10,
  "origin": "https://fixture.vaulted.example",
  "productIndexUrls": ["https://fixture.vaulted.example/protection"],
  "adapter": "json-ld",
  "authorization": { "status": "approved", "evidence": "Owned local fixtures created for VAULTED tests" },
  "rights": { "data": "owned", "media": "owned" },
  "crawl": { "minDelayMs": 1000, "concurrency": 1, "userAgent": "VAULTEDCatalogFixture/1.0 (+mailto:catalog@vaulted.example)" }
}
```

The orchestrator must require `--fixture-dir` for `mode: "fixture"` and must never send a network request for that mode.

- [ ] **Step 4: Add source-directory validation and commit**

`scripts/catalog/validate-sources.ts` reads every JSON file, parses it with `sourceSchema`, asserts every index URL shares the configured origin, and logs enabled/disabled counts without printing secrets.

Run: `npm test -- tests/unit/catalog-source-schema.test.ts && npm run catalog:validate-sources`
Expected: tests pass; validation reports one disabled example and one enabled fixture-only source.

```powershell
git add package.json package-lock.json scripts/catalog/source-schema.ts scripts/catalog/validate-sources.ts scripts/catalog/sources tests/unit/catalog-source-schema.test.ts
git commit -m "feat: define authorized catalog sources"
```

### Task 2: Implement robots-aware, rate-limited fetching

**Files:**
- Create: `scripts/catalog/fetcher.ts`
- Create: `scripts/catalog/fixture-fetcher.ts`
- Create: `tests/unit/catalog-ingestion-fetcher.test.ts`

- [ ] **Step 1: Write failing fetch-policy tests**

```ts
import { expect, it, vi } from "vitest";
import { createCatalogFetcher } from "@/scripts/catalog/fetcher";

it("refuses a URL outside the authorized origin", async () => {
  const fetcher = createCatalogFetcher({ origin: "https://supplier.example", userAgent: "VAULTEDCatalogBot/1.0 (+mailto:catalog@vaulted.example)", minDelayMs: 1000, fetchImpl: vi.fn() as typeof fetch });
  await expect(fetcher.text("https://other.example/product")).rejects.toThrow(/origin/i);
});

it("refuses robots-disallowed paths", async () => {
  const fetchImpl = vi.fn()
    .mockResolvedValueOnce(new Response("User-agent: *\nDisallow: /private"))
    .mockResolvedValueOnce(new Response("should not fetch"));
  const fetcher = createCatalogFetcher({ origin: "https://supplier.example", userAgent: "VAULTEDCatalogBot/1.0 (+mailto:catalog@vaulted.example)", minDelayMs: 1000, fetchImpl });
  await expect(fetcher.text("https://supplier.example/private/item")).rejects.toThrow(/robots/i);
  expect(fetchImpl).toHaveBeenCalledTimes(1);
});
```

- [ ] **Step 2: Implement exact fetch safeguards**

```ts
// scripts/catalog/fetcher.ts
import robotsParser from "robots-parser";

type Options = { origin: string; userAgent: string; minDelayMs: number; fetchImpl?: typeof fetch };
export function createCatalogFetcher({ origin, userAgent, minDelayMs, fetchImpl = fetch }: Options) {
  let lastRequestAt = 0;
  let robots: ReturnType<typeof robotsParser> | undefined;
  const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
  const sameOrigin = (url: string) => new URL(url).origin === new URL(origin).origin;
  const retryable = new Set([429, 502, 503, 504]);
  const retryDelay = (response: Response) => {
    const header = response.headers.get("retry-after");
    if (!header) return minDelayMs;
    const seconds = Number(header);
    const milliseconds = Number.isFinite(seconds) ? seconds * 1000 : Date.parse(header) - Date.now();
    return Math.min(30_000, Math.max(minDelayMs, milliseconds));
  };

  async function fetchOnce(url: string) {
    const wait = Math.max(0, minDelayMs - (Date.now() - lastRequestAt));
    if (wait) await pause(wait);
    const response = await fetchImpl(url, { headers: { "user-agent": userAgent, accept: "text/html,application/json,image/*" }, redirect: "error", signal: AbortSignal.timeout(15_000) });
    lastRequestAt = Date.now();
    return response;
  }

  async function request(url: string, checkRobots = true): Promise<Response> {
    if (!sameOrigin(url)) throw new Error(`URL is outside authorized origin: ${url}`);
    if (checkRobots) {
      robots ??= robotsParser(new URL("/robots.txt", origin).href, await (await request(new URL("/robots.txt", origin).href, false)).text());
      if (!robots.isAllowed(url, userAgent)) throw new Error(`Blocked by robots policy: ${url}`);
    }
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const response = await fetchOnce(url);
      if (response.ok) return response;
      if (attempt === 0 && retryable.has(response.status)) { await pause(retryDelay(response)); continue; }
      throw new Error(`HTTP ${response.status} for ${url}`);
    }
    throw new Error(`Fetch attempts exhausted for ${url}`);
  }

  return {
    async text(url: string) { return (await request(url)).text(); },
    async bytes(url: string) { return new Uint8Array(await (await request(url)).arrayBuffer()); },
  };
}
```

Do not retry `401`, `403`, robots denial, redirects or schema errors. Never log response bodies or credentials.

- [ ] **Step 3: Add a path-safe fixture fetcher**

`fixture-fetcher.ts` implements the same `text`/`bytes` surface without importing or calling global `fetch`. It verifies the URL origin, decodes the URL path once, maps `/protection` to `index.html`, maps other paths beneath the configured fixture root, resolves with `node:path`, and rejects a resolved path unless `relative(root, resolved)` is non-empty and does not start with `..` or become absolute. Add tests for a valid product fixture, cross-origin URL, encoded `..` traversal and missing file.

- [ ] **Step 4: Verify and commit**

Run: `npm test -- tests/unit/catalog-ingestion-fetcher.test.ts`
Expected: origin and robots tests pass without making the blocked request.

```powershell
git add scripts/catalog/fetcher.ts scripts/catalog/fixture-fetcher.ts tests/unit/catalog-ingestion-fetcher.test.ts
git commit -m "feat: add respectful catalog fetcher"
```

### Task 3: Parse JSON-LD and supplier HTML into a raw record

**Files:**
- Create: `scripts/catalog/raw-product.ts`
- Create: `scripts/catalog/adapters/adapter.ts`
- Create: `scripts/catalog/adapters/json-ld.ts`
- Create: `scripts/catalog/adapters/supplier-html-v1.ts`
- Create: `scripts/catalog/adapters/index.ts`
- Create: `scripts/catalog/generate-test-fixtures.ts`
- Create: `tests/fixtures/catalog/product-json-ld.html`
- Create: `tests/fixtures/catalog/product-supplier.html`
- Generate: `tests/fixtures/catalog/pipeline/index.html`
- Generate: `tests/fixtures/catalog/pipeline/products/*.html`
- Create: `tests/unit/catalog-ingestion-parser.test.ts`

- [ ] **Step 1: Define the raw record and adapter contract**

```ts
// scripts/catalog/raw-product.ts
import { z } from "zod";

export const rawProductSchema = z.object({
  sourceProductId: z.string().min(1),
  sourceUrl: z.url(),
  title: z.string().min(3),
  description: z.string().min(20),
  categoryLabel: z.string().min(2),
  vendor: z.string().min(2),
  mediaUrls: z.array(z.url()).min(1),
  variants: z.array(z.object({
    sku: z.string().min(2),
    title: z.string().min(1),
    priceUsd: z.number().min(9.99).max(99.99),
    available: z.boolean(),
    options: z.record(z.string(), z.string()),
  })).min(1),
  specifications: z.record(z.string(), z.string()),
});
export type RawProduct = z.infer<typeof rawProductSchema>;
```

```ts
// scripts/catalog/adapters/adapter.ts
import type { RawProduct } from "../raw-product";
export interface SourceAdapter {
  discoverProductUrls(indexHtml: string, indexUrl: string): string[];
  parseProduct(html: string, sourceUrl: string): RawProduct;
}
```

- [ ] **Step 2: Write owned fixtures with complete known fields**

`product-json-ld.html` contains one `Product` JSON-LD object with two `Offer` entries, absolute owned-image URLs and `additionalProperty` entries for material, dimensions, pack count and compatibility. `product-supplier.html` contains the same information in semantic `data-field` attributes. Use invented supplier/product names and `.example` domains only; include no copied text or media.

`generate-test-fixtures.ts` reads the ten owned concept records from `src/data/catalog.generated.json`, emits one fixture index plus ten distinct JSON-LD product pages under `pipeline/`, and uses only `https://fixture.vaulted.example/...` URLs. Convert canonical cents to JSON-LD decimal USD, map the five canonical categories to the reviewed supplier labels in Task 4, and include source ID, description, vendor, SKU, options, availability, material, dimensions, pack count and compatibility for every record. Sort by handle before writing so repeated generation is byte-stable.

- [ ] **Step 3: Write failing equivalence tests**

```ts
import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { jsonLdAdapter } from "@/scripts/catalog/adapters/json-ld";
import { supplierHtmlV1Adapter } from "@/scripts/catalog/adapters/supplier-html-v1";

it.each([
  [jsonLdAdapter, "product-json-ld.html"],
  [supplierHtmlV1Adapter, "product-supplier.html"],
])("extracts a complete raw product", (adapter, fixture) => {
  const html = readFileSync(`tests/fixtures/catalog/${fixture}`, "utf8");
  const result = adapter.parseProduct(html, "https://supplier.example/products/archive-holder");
  expect(result.variants).toHaveLength(2);
  expect(result.variants[0].sku).toBe("SUP-ARCH-35");
  expect(result.specifications).toMatchObject({ material: "UV-resistant acrylic", packCount: "1" });
});
```

- [ ] **Step 4: Implement both adapters**

Both adapters implement discovery: JSON-LD reads a reviewed `ItemList` and the supplier adapter reads only `a[data-product-link]`; each resolves relative URLs against the index URL, removes fragments, rejects other origins and returns a sorted de-duplicated list. The JSON-LD product parser must locate a script whose parsed object has `@type: "Product"`, flatten `@graph` when present, normalize single/array images and offers, and validate with `rawProductSchema`. The HTML parser uses Cheerio selectors scoped to `[data-product]`; it must throw a message naming every absent critical field. Do not silently fall back between unrelated selectors because source markup changes must fail visibly.

Run: `npx tsx scripts/catalog/generate-test-fixtures.ts && npm test -- tests/unit/catalog-ingestion-parser.test.ts`
Expected: both fixture cases pass and a fixture with a removed SKU fails.

- [ ] **Step 5: Commit**

```powershell
git add scripts/catalog/raw-product.ts scripts/catalog/adapters scripts/catalog/generate-test-fixtures.ts tests/fixtures/catalog tests/unit/catalog-ingestion-parser.test.ts
git commit -m "feat: parse authorized supplier products"
```

### Task 4: Normalize, categorize and reject prohibited products

**Files:**
- Create: `scripts/catalog/normalize.ts`
- Create: `scripts/catalog/category-map.ts`
- Create: `tests/unit/catalog-ingestion-normalize.test.ts`

- [ ] **Step 1: Write failing normalization and safety tests**

```ts
import { expect, it } from "vitest";
import { normalizeProduct } from "@/scripts/catalog/normalize";
import { approvedMedia, validRawProduct } from "../fixtures/catalog/valid-raw-product";

const context = { sourceId: "supplier-a", authorizationEvidence: "Vendor agreement 2026-07-01", verifiedAt: "2026-07-14", media: approvedMedia };

it("maps a supplier holder to the canonical schema", () => {
  const product = normalizeProduct(validRawProduct, context);
  expect(product.category).toBe("card-protection");
  expect(product.variants[0].price.amount).toBe(3499);
  expect(product.sourceMetadata.sourceUrl).toBe(validRawProduct.sourceUrl);
});

it.each(["random pack", "mystery box", "card break", "raffle entry", "sealed trading cards"])("rejects prohibited inventory: %s", (title) => {
  expect(() => normalizeProduct({ ...validRawProduct, title }, context)).toThrow(/prohibited/i);
});
```

`valid-raw-product.ts` exports one complete invented `RawProduct` plus `approvedMedia` containing a reviewed local record at `/media/products/imported/fixture-archive-holder.webp`, dimensions `1600×1600`, and descriptive alt text. It contains no copied supplier data.

- [ ] **Step 2: Implement explicit category mapping**

`category-map.ts` maps reviewed supplier labels to exactly:

```ts
export const categoryMap = {
  "Card Sleeves": "card-protection",
  "Top Loaders": "card-protection",
  "Magnetic Holders": "card-protection",
  "Graded Card Storage": "graded-storage",
  "Binders": "binder-systems",
  "Comic Protection": "comic-protection",
  "Coin Storage": "coin-stamp-storage",
  "Stamp Storage": "coin-stamp-storage",
} as const;
```

Unknown labels fail into an audit quarantine; they are never guessed.

- [ ] **Step 3: Implement canonical normalization**

`normalizeProduct` must:

1. Scan normalized title, description and category for prohibited terms before mapping.
2. Produce a stable handle from source ID plus source product ID; de-duplicate against the current run.
3. Convert USD decimal values to integer cents with `Math.round(value * 100)`.
4. Preserve the vendor SKU; do not rewrite it. The canonical schema already accepts non-whitespace imported SKUs.
5. Map only named specifications and fail if material, dimensions, pack count or compatibility is missing.
6. Set `sourceMetadata`, `rightsStatus: "licensed-import"` and a UTC verification date from the run context.
7. Validate the final object with `productSchema`.

Run: `npm test -- tests/unit/catalog-ingestion-normalize.test.ts`
Expected: canonical, price, prohibited-term and missing-field cases pass.

- [ ] **Step 4: Commit**

```powershell
git add scripts/catalog/normalize.ts scripts/catalog/category-map.ts tests/unit/catalog-ingestion-normalize.test.ts tests/fixtures/catalog/valid-raw-product.ts
git commit -m "feat: normalize safe protection catalog"
```

### Task 5: Download and inspect authorized high-resolution media

**Files:**
- Create: `scripts/catalog/media.ts`
- Create: `scripts/catalog/media-review.ts`
- Create: `tests/unit/catalog-ingestion-media.test.ts`
- Create: `public/media/products/imported/.gitkeep`
- Create: `data/catalog/media-review.json`
- Create: `tests/fixtures/catalog/media-review.fixture.json`

- [ ] **Step 1: Write failing resolution and duplicate tests**

```ts
import sharp from "sharp";
import { expect, it } from "vitest";
import { inspectMedia } from "@/scripts/catalog/media";

it("rejects images below 1600 pixels on the longest edge", async () => {
  const bytes = await sharp({ create: { width: 800, height: 800, channels: 3, background: "white" } }).jpeg().toBuffer();
  await expect(inspectMedia(bytes, "image/jpeg")).rejects.toThrow(/1600/);
});

it("returns a stable content hash for approved media", async () => {
  const bytes = await sharp({ create: { width: 2000, height: 1600, channels: 3, background: "white" } }).jpeg().toBuffer();
  expect((await inspectMedia(bytes, "image/jpeg")).sha256).toHaveLength(64);
});
```

- [ ] **Step 2: Implement technical inspection**

```ts
// scripts/catalog/media.ts
import { createHash } from "node:crypto";
import sharp from "sharp";

const allowedTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
export async function inspectMedia(bytes: Uint8Array, contentType: string) {
  if (!allowedTypes.has(contentType.split(";")[0])) throw new Error(`Unsupported media type: ${contentType}`);
  if (bytes.byteLength > 20 * 1024 * 1024) throw new Error("Media exceeds 20 MB source limit");
  const metadata = await sharp(bytes, { failOn: "error" }).metadata();
  const width = metadata.width ?? 0;
  const height = metadata.height ?? 0;
  if (Math.max(width, height) < 1600) throw new Error("Media must be at least 1600 pixels on the longest edge");
  if (Math.min(width, height) < 1000) throw new Error("Media must be at least 1000 pixels on the shortest edge");
  return { width, height, sha256: createHash("sha256").update(bytes).digest("hex") };
}
```

- [ ] **Step 3: Add the mandatory human watermark/rights review**

`data/catalog/media-review.json` stores records shaped as:

```json
{
  "sourceUrl": "https://supplier.example/media/archive-holder.jpg",
  "authorizationEvidence": "Vendor agreement 2026-07-01",
  "reviewer": "",
  "reviewedAt": "",
  "watermark": "unreviewed",
  "rights": "licensed"
}
```

`media-review.ts` permits export only when `reviewer` and `reviewedAt` are present, `rights` is `licensed` or `owned`, and `watermark` is `none`. `present`, `uncertain` and `unreviewed` are quarantined. This gate detects the limitation honestly: automated image heuristics do not prove watermark absence or copyright ownership.

The fixture generator creates ten distinct 2000×1600 JPEGs with Sharp under `tests/fixtures/catalog/pipeline/media/` and writes `media-review.fixture.json` with `rights: "owned"`, `watermark: "none"`, and reviewer `VAULTED synthetic fixture generator`. Fixture approvals are valid only for those generated hashes and must never be copied to a live-source review record.

- [ ] **Step 4: Save deterministic local media**

After review, save the original approved bytes as `<sha256>.<ext>` under `public/media/products/imported/`; generate 800 px and 1600 px WebP derivatives with Sharp without cropping product content. Store relative paths, dimensions and hash in the canonical media records. A repeated hash reuses the file; a URL whose bytes change creates a new audit entry and requires renewed review.

Run: `npm test -- tests/unit/catalog-ingestion-media.test.ts`
Expected: small, unsupported and unreviewed images fail; approved high-resolution, watermark-free fixtures pass.

- [ ] **Step 5: Commit**

```powershell
git add scripts/catalog/media.ts scripts/catalog/media-review.ts tests/unit/catalog-ingestion-media.test.ts tests/fixtures/catalog/media-review.fixture.json public/media/products/imported/.gitkeep data/catalog/media-review.json
git commit -m "feat: gate imported catalog media"
```

### Task 6: Orchestrate ingestion and export an auditable catalog

**Files:**
- Create: `scripts/catalog/run.ts`
- Create: `scripts/catalog/export.ts`
- Create: `data/catalog/ingestion-manifest.schema.json`
- Create: `tests/unit/catalog-ingestion-export.test.ts`
- Modify: `src/data/catalog.ts`
- Generate: `src/data/catalog.generated.json`
- Generate: `data/catalog/ingestion-manifest.json`

- [ ] **Step 1: Write a failing deterministic-export test**

```ts
import { mkdtemp, readFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { exportCatalog } from "@/scripts/catalog/export";
import { normalizedProducts } from "../fixtures/catalog/normalized-products";

it("sorts products and writes a source audit manifest", async () => {
  const dir = await mkdtemp(join(tmpdir(), "vaulted-catalog-"));
  await exportCatalog({ products: normalizedProducts.slice().reverse(), outputDir: dir, runId: "test-run", startedAt: "2026-07-14T00:00:00.000Z" });
  const catalog = JSON.parse(await readFile(join(dir, "catalog.generated.json"), "utf8"));
  const manifest = JSON.parse(await readFile(join(dir, "ingestion-manifest.json"), "utf8"));
  expect(catalog.map((item: { handle: string }) => item.handle)).toEqual([...catalog.map((item: { handle: string }) => item.handle)].sort());
  expect(manifest.products[0]).toHaveProperty("sourceUrl");
  expect(manifest.products[0]).toHaveProperty("mediaHashes");
});
```

- [ ] **Step 2: Implement export and manifest rules**

`exportCatalog` validates the full array with `catalogSchema`, sorts by handle, rejects duplicate IDs/handles/SKUs/media hashes with conflicting rights, writes UTF-8 JSON with two-space indentation, and writes a manifest containing run ID, timestamps, source config hash, source URL, source product ID, SKU list, media hashes, rights evidence, parser adapter, warnings and rejection counts. Never put credentials, cookies or response bodies in the manifest.

- [ ] **Step 3: Implement the CLI orchestrator**

`run.ts` accepts only `--source <configured-id>` and optional `--fixture-dir <local-path>`; it must not accept arbitrary origins. `mode: "fixture"` requires a fixture directory and disables network access; `mode: "live"` rejects `--fixture-dir`. The sequence is:

```text
validate source -> check authorization -> discover configured index URLs
-> fetch product URLs -> parse -> normalize -> download/inspect/review media
-> deduplicate -> validate catalog -> export catalog + audit manifest
```

Exit non-zero if any enabled source violates authorization, robots, critical schema, price range, product-category, media-rights or watermark gates. Non-critical individual-record failures are written to a quarantine report and make the run non-publishable until explicitly resolved; there is no `--force` bypass. When `maxProducts` is below the canonical catalog minimum, write a reviewed dry-run preview and audit manifest under `data/catalog/dry-run/<source-id>/` but never replace `src/data/catalog.generated.json`.

- [ ] **Step 4: Switch the storefront to validated generated data**

`src/data/catalog.ts` imports `catalog.generated.json`, parses it with `catalogSchema`, and exports the result. In demo development, a documented `NEXT_PUBLIC_CATALOG_MODE=concept` may use the owned generated concept catalog from plan 2. `VAULTED_BUILD_MODE=production` requires `NEXT_PUBLIC_CATALOG_MODE=imported` and every record to have `rightsStatus: "licensed-import"` or `"owned-import"`; `owned-generated` concepts must fail the production gate.

- [ ] **Step 5: Run the fixture pipeline**

Run: `npm run catalog:verify && npm run catalog:ingest -- --source fixture-authorized --fixture-dir tests/fixtures/catalog/pipeline && npm run typecheck && npm run build`
Expected: tests pass, the fixture run writes deterministically sorted catalog/manifest output, and the storefront static build succeeds.

- [ ] **Step 6: Commit**

```powershell
git add scripts/catalog/run.ts scripts/catalog/export.ts data/catalog src/data/catalog.ts src/data/catalog.generated.json tests/unit/catalog-ingestion-export.test.ts tests/fixtures/catalog/normalized-products.ts
git commit -m "feat: export auditable vaulted catalog"
```

### Task 7: Onboard the first real authorized source

**Entry condition:** The user provides a source domain plus written authorization evidence and media-use terms. If these are absent, stop at the fixture-tested pipeline; do not substitute an unapproved site.

**Files:**
- Create: `scripts/catalog/sources/<approved-source-id>.json`
- Create or modify: `scripts/catalog/adapters/<approved-source-id>.ts`
- Create: `tests/fixtures/catalog/<approved-source-id>/*`
- Create: `docs/catalog-sources/<approved-source-id>.md`
- Modify: `data/catalog/media-review.json`

- [ ] **Step 1: Record the source decision**

The source record must name the contracting party, approved domain/path scope, data rights, media rights, authorization date/evidence reference, request-rate limit, robots result, adapter owner, change-review date and revocation process. Do not commit private contracts or credentials; commit a non-sensitive evidence reference.

- [ ] **Step 2: Capture minimal owned test fixtures**

Save only the smallest licensed HTML/JSON fragments required to test selectors, redact personal data and tokens, and do not commit remote product images. Add a source-specific parser test that fails when SKU, variants, specs or media URLs disappear.

- [ ] **Step 3: Run a one-product dry run**

Add a `maxProducts: 1` reviewed source setting for the first run. Run `npm run catalog:ingest -- --source <approved-source-id>` and review the non-publishable output under `data/catalog/dry-run/<approved-source-id>/`: raw source URL, canonical JSON, every variant, every specification, all local image crops, all alt text, rights evidence and the quarantine report.

- [ ] **Step 4: Run and approve the full import**

Remove `maxProducts` only after the dry run is approved, then run: `npm run catalog:ingest -- --source <approved-source-id> && npm run catalog:verify && npm run lint && npm run typecheck && npm run test && npm run build && npm run test:e2e`
Expected: every command exits 0, every published product has an audit record, and no source/media item remains unreviewed.

- [ ] **Step 5: Commit source onboarding**

```powershell
git add scripts/catalog/sources scripts/catalog/adapters tests/fixtures/catalog docs/catalog-sources data/catalog src/data/catalog.generated.json public/media/products/imported
git commit -m "data: import approved vaulted catalog source"
```
