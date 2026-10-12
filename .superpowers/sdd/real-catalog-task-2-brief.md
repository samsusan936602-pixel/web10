# Real Catalog Task 2 Brief — Robots-Aware Sitemap Discovery

Work only in `D:\codex-project\web10\.worktrees\vaulted-storefront` on branch `codex/vaulted-storefront`.

Read first:

- `docs/superpowers/plans/2026-07-15-vaulted-real-catalog-discovery.md` (Global Constraints, File Map, Task 2)
- `src/catalog/research-schema.ts`
- `data/catalog/source-registry.json`
- `tests/unit/catalog-research-schema.test.ts`

Use `superpowers:test-driven-development`. Do not make live discovery requests in unit tests; use owned local fixtures and mocked `fetch`.

## Scope

Create only:

- `scripts/catalog/discovery/robots.ts`
- `scripts/catalog/discovery/fetcher.ts`
- `scripts/catalog/discovery/sitemap.ts`
- `tests/unit/catalog-discovery-fetcher.test.ts`

Produce the plan interfaces: `parseRobots`, `isAllowedByRobots`, `createDiscoveryFetcher`, and `discoverProductUrls`.

## Mandatory behavior

1. Parse robots groups and select the most specific user-agent match. Preserve Allow, Disallow, Crawl-delay, and Sitemap. Use longest matching rule, with Allow winning equal-length ties. Empty Disallow allows.
2. Include query text when matching a robots rule that contains `?`.
3. Every network target must be a canonical HTTPS URL on the configured exact origin. Reject credentials, fragments, encoded traversal/dot segments, backslashes, control characters, cross-origin URLs, IP/host confusion, and all redirects (manual redirect mode).
4. Apply the exported mandatory catalog-path deny policy before both robots checks and source product regexes. It must therefore block nested and locale-prefixed cart/checkout/account/search/review/recommendation/API/admin/CDN routes even if a future source regex is accidentally broad.
5. One in-flight request per origin. Effective delay is the larger of registry `crawlDelayMs`, robots Crawl-delay, and 2,000 ms. Failed responses and redirect responses must still advance the rate-limit clock.
6. Recurse same-origin sitemap indexes only, maximum depth 3. Detect cycles. Cap unique discovered sitemap/product URLs so the 2,000-product limit cannot be bypassed by an index fan-out.
7. Accept a product URL only when it passes, in order: canonical URL validation, central deny policy, robots policy, then a fully anchored source `productPathPatterns` expression. Sort and deduplicate output deterministically.
8. No files are written by these modules. Do not parse product pages, normalize products, download images, or change the runtime catalog in this task.

## Required RED tests

- ordinary reviewed product path allowed;
- `/cart`, `/cart/add`, `/en/cart/add`, checkout, account/customer, search, reviews/customer photos, recommendations, API/admin/CDN all rejected before fetch;
- cross-origin URL and cross-origin redirect rejected;
- encoded traversal, dot segments, backslash, credentials, fragment, non-HTTPS rejected;
- robots empty Disallow, longest path, Allow tie, user-agent specificity, and query rule behavior;
- larger published Crawl-delay wins and failure/redirect updates the delay;
- concurrent requests serialize per origin;
- sitemap indexes stay on origin, stop at depth 3, detect cycles, cap total work, collapse duplicates, and return sorted URLs;
- a broad source regex cannot override the central deny policy.

## Verification

Run the focused test first, then full unit tests, typecheck, lint, build, dependency audit/tree, Playwright, and confirm port 3000 is free. Commit only the four scoped paths and report the commit hash plus RED/GREEN evidence.
