# Real Catalog Task 3 Brief — Factual Product Page Parsing

Work in `D:\codex-project\web10\.worktrees\vaulted-storefront` from clean HEAD `9a211ef07231e5ae94f5fdb4a67943d744322050`.

Read the plan Global Constraints/File Map/Task 3, current research schema, and Task 2 fetcher interfaces. Use TDD. All fixtures must be invented and owned; no live requests or copied vendor prose/media.

## Exact scope

Create only:

- `scripts/catalog/discovery/json-ld.ts`
- `scripts/catalog/discovery/html-product.ts`
- `tests/fixtures/catalog-discovery/shopify-product.html`
- `tests/fixtures/catalog-discovery/magento-product.html`
- `tests/unit/catalog-discovery-parser.test.ts`

Produce `extractProductJsonLd` and `parseProductPage`. Do not normalize/classify/deduplicate, write catalog files, download media, or change runtime/package files.

## Required behavior

1. Parse every `script[type="application/ld+json"]` independently. A malformed block must not hide a later valid block. Support arrays and recursively flattened `@graph`, but bound recursion/work and ignore cyclic/non-plain structures.
2. Accept `@type` as string or array and retain only exact case-insensitive `Product` types. Ignore ProductGroup unless an actual Product node/variant is present. Require a verified SKU or MPN; never synthesize one.
3. Extract explicitly mapped factual values only: brand, title/name, SKU/MPN, USD price in integer cents, availability, variant SKU/title/options, factual specs, remote image URL plus known dimensions when explicitly present. Do not copy descriptions, reviews, ratings, testimonials, FAQs, recommendations, customer photos, HTML prose, or arbitrary JSON-LD keys.
4. Handle scalar/array Offer, AggregateOffer lowPrice when currency is USD, availability schema URLs, `hasVariant`, and variant offers deterministically. Reject malformed/non-finite/negative prices and do not infer currency, dimensions, material, stock, or compatibility.
5. Merge only reviewed HTML facts: exact price/currency meta tags, `[itemprop="sku"]`, and label/value rows inside explicit owned specification containers (`[data-product-specifications]`, `[data-product-specs]`, `.product-specifications`, `#product-specifications`). Never read generic tables or anything under review/UGC/recommendation/customer-photo containers.
6. Normalize whitespace and strip markup from factual text. Reject empty/unknown/TBD labels or values per the research schema. Prevent duplicate spec labels or variants from silently overriding conflicting values; fail closed or preserve the first deterministic reviewed fact with a rejection signal.
7. Remote media is metadata only. Require canonical HTTPS, no credentials; record URLs/dimensions but do not fetch, hotlink, download, strip watermarks, or mark rights approved.
8. `parseProductPage` must take explicit source id, source URL, HTML, and fetched-at context (or an equivalent typed object), and return data suitable for `rawDiscoveredProductSchema` validation. It must never use current time implicitly in tests.

## Required tests

- expected initial module-not-found RED;
- Shopify-style Product with two variants and safe remote media metadata;
- Magento-style Product plus reviewed SKU/spec table and price meta fallback;
- multiple JSON-LD blocks, nested/array `@graph`, Product `@type` array;
- malformed JSON before a valid Product;
- missing SKU/MPN rejection;
- non-USD/missing-currency/bad price behavior;
- reviews/ratings/FAQ/customer photos/recommendations and generic marketing/spec-looking tables ignored;
- explicit specs parsed with normalized whitespace;
- variant/offer arrays deterministic and duplicate/conflict behavior tested;
- malicious keys, excessive nesting/work, invalid media URL/dimension combinations fail closed;
- invented fixture text contains no vendor claims, copied prose, or remote image bytes.

Run focused RED/GREEN, then full tests, typecheck, lint, build, audit/dependency tree, isolated Playwright if port 3000 is occupied, clean temp artifacts/port, commit only the scoped files, and update the ignored report.
