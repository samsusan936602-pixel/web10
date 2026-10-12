# Real Catalog Task 1 Report

Date: 2026-07-15 (Asia/Shanghai)
Branch: `codex/vaulted-storefront`
Scope: Task 1 only

## Commits

- `bad0b51` — Revert `feat: add owned vaulted catalog media`
- `e0f5468` — Define real catalog research boundary
- `eb0de08` — Harden catalog source path policy

- `ce5163c22d91089c2ce8df2b44eb7fb33e80b86c` - Close catalog path policy bypasses

- `272adc00d353ca6f85c9562abf4b0450b5469458` - Normalize catalog route mutations

## Generated media removal

- Safely reverted historical commit `cdb89df05df4dbf9dbb7f7a592d19f313c724e40`.
- Confirmed all 16 generated WebPs are absent.
- Confirmed `docs/assets/product-media-manifest.md` is absent.
- Left the existing runtime catalog and concept schema/tests unchanged, as required.

## TDD record

1. Added the missing-schema test first.
2. Captured the expected RED failure: Vite/Vitest could not resolve `@/src/catalog/research-schema` and collected zero tests.
3. Added the minimal source-rights schema and captured GREEN: 1/1.
4. Expanded fail-closed schema coverage and captured RED: 48 failed, 1 passed.
5. Implemented the full research schema boundary and captured GREEN: 49/49.
6. Added registry tests and captured the expected RED failure: unresolved `@/data/catalog/source-registry.json`.
7. Added the reviewed registry and captured GREEN: 59/59.

## Direct robots and sitemap preflight

Method: direct HTTPS GET with `VAULTED-CatalogResearch/1.0`, redirects disabled, no authentication, retries, proxying, identity rotation, or access-control bypass. Review date: 2026-07-15.

| Source | Robots result | Published sitemap result | Enabled | Registry delay | Notes |
| --- | --- | --- | --- | --- | --- |
| BCW | 200, no redirect | `https://www.bcwsupplies.com/sitemap.xml`: 200 XML, no redirect | yes | 30,000 ms | Sitemap publishes item/category children. Robots includes bot-specific 10s and 30s delays; registry conservatively uses the largest observed value. |
| Ultra PRO | 200, no redirect | `https://ultrapro.com/sitemap.xml`: 200 XML, no redirect | yes | 10,000 ms | Shopify product sitemap children expose `/products/`. Robots includes bot-specific 1s and 10s delays; registry conservatively uses the largest observed value. |
| LIGHTHOUSE | 200, no redirect | `https://www.lighthouse.us/sitemap.xml`: 200 XML, no redirect | yes | 2,000 ms | Root-level `.html` product URLs require narrow coin/stamp terms. |
| Vault X US | 200, no redirect | `https://us.vaultx.com/sitemap.xml`: 200 XML, no redirect | yes | 2,000 ms | Shopify product sitemap children expose `/products/`; licensed-set and deck-box path terms are excluded. |
| Gamegenic | 200, no redirect | `https://www.gamegenic.com/sitemap_index.xml`: 200 XML, no redirect | yes | 2,000 ms | Product sitemap exposes English `/product/`; art sleeves, dice, deck boxes, playmats, and boosters are excluded. |
| Cardboard Gold | 200, no redirect | `https://www.cardboardgold.com/sitemap.xml`: 200 XML, no redirect | yes | 2,000 ms | Legacy root-level `.html` URLs are restricted to reviewed Card Saver, soft sleeve, and 3x4 toploader shapes. |
| Topps supplies | 403, no redirect | `https://www.topps.com/sitemap.xml`: 403, no redirect | no | 2,000 ms | Kept disabled. Official indexed supply URLs under `/products/` were reviewed only to create a narrow allowlist; no crawl bypass was attempted. |

Preflight results are operational crawl review only. They are not commercial-media rights evidence.

## Media rights

- Every registry entry remains `pending`.
- No evidence field appears on a pending entry.
- No product image was downloaded, copied, hotlinked, or published.

## Reviewer fixes

- Added exported `isDeniedProductPath` as the centralized runtime-first deny policy for future discovery code.
- The policy rejects transactional, account/customer, search, review/UGC, recommendation, API/admin, and CDN/static routes at any nesting depth, including locale-prefixed paths.
- The policy fails closed on non-rooted, double-slash, dot-segment, encoded traversal/separator/control, backslash, malformed-percent, query, fragment, and whitespace paths.
- Registry patterns must compile, begin at `^/`, end at a real unescaped `$`, contain no ungrouped top-level alternation, and fail a comprehensive denied-path challenge matrix. This is defense in depth and does not replace the mandatory runtime deny call.
- Sitemap URLs must be unique within a source after URL canonicalization; host case, default ports, dot segments, and fragments cannot disguise a duplicate.
- BCW discovery patterns now use reviewed card-sleeve, card-sized toploader, magnetic-holder, graded-box, comic-protection, and concrete coin snap/tube slug families. Phone, tablet, record, photo, poster, magazine, generic storage, card-game, and arbitrary coin/stamp paths are first-stage rejections.

### Reviewer-fix TDD record

1. Added adversarial tests and captured RED: 59 failed, 66 passed (125 total).
2. Implemented the centralized deny, canonical sitemap uniqueness, and schema pattern checks; the focused run then had only the 15 intended BCW relevance failures.
3. Tightened BCW patterns and captured GREEN: 125/125.
4. Added an ungrouped top-level alternation bypass and captured RED: 1 failed, 125 passed.
5. Rejected top-level alternation and captured final focused GREEN: 126/126.

### Second re-review fixes

- Sitemap duplicate detection now decodes percent-encoded unreserved characters, retains URL parser normalization for host case/default ports/dot segments, strips fragments, and canonicalizes the hex case of remaining percent escapes.
- The exported deny policy now rejects parameterized route segments, denied route basenames with extensions, and every percent-encoded product path. The schema challenge matrix includes extension, parameter, and residual/double-encoding probes.
- All six enabled source allowlists now reject the prohibited phone/tablet/photo/record/poster/magazine/generic-storage/apparel/playmat/dice/deck-box/random/mystery/booster/sealed-pack/pack-holder/licensed/franchise/actual-collectible shapes at the source-regex layer while preserving reviewed relevant URLs.

### Second re-review TDD record

1. Added the sitemap, central-deny, schema-deny, six required false-positive, and all-source prohibited-term tests first.
2. Captured RED: 169 failed, 132 passed (301 total).
3. Implemented canonical URL and central/schema deny changes; the next focused run left only the intended 156 source-registry relevance failures (156 failed, 145 passed).
4. Tightened all six enabled source patterns and captured focused GREEN: 301/301.

### Third-review fixes

- Added deterministic route-segment classification for denied tokens followed by alternate delimiters, version digits, or collapsed action suffixes. The schema defense matrix is generated from the same mutation families and includes all eight reviewer examples.
- Exported `isProhibitedCatalogCandidatePath`, which lowercases and strips non-alphanumerics before checking prohibited catalog stems. `isDeniedProductPath` invokes it so future discovery has a single fail-closed gate.
- Replaced delimiter-bound source lookaheads in all six enabled entries with delimiter-agnostic prohibited stem forms, including obfuscated Pokemon, Magic, and Yu-Gi-Oh spellings.
- Direct source-regex coverage checks every one of the 23 reviewer mutations across all six enabled sources in leading/trailing order, uppercase, and altered-separator forms while preserving reviewed controls.

### Third-review TDD record

1. Added generated structural-route, schema-defense, central relevance, and six-source mutation tests first.
2. Captured RED: 439 failed, 319 passed (758 total).
3. Implemented the reusable central structural and relevance classifiers; the next focused run left exactly the intended 138 source-regex failures (138 failed, 620 passed).
4. Hardened all six enabled source patterns and captured GREEN: 758/758.
5. Expanded casing/separator/order coverage and captured final focused GREEN: 1,448/1,448.

## Dependency and verification record

- `cheerio@1.2.0` and `fast-xml-parser@5.10.0` are exact dev dependencies.
- `npm ls`: clean; exact parser versions present.
- `npm audit --audit-level=low`: 0 vulnerabilities.
- Focused test: 1,448/1,448 passed.
- Full unit test: 1,543/1,543 passed across 7 files.
- `npm run typecheck`: passed.
- `npm run lint`: passed.
- `npm run build`: passed; static routes generated.
- `npm run qa`: passed end to end.
- Playwright: 2/2 passed (desktop and mobile).
- Port 3000: free before and after e2e.
- Second re-review scope gate: exactly `data/catalog/source-registry.json`, `src/catalog/research-schema.ts`, and `tests/unit/catalog-research-schema.test.ts` differ from `eb0de08`.
- `package.json` and `package-lock.json` are unchanged from `eb0de08`; no Task 2 robots, fetcher, or sitemap module exists.
- Third-review e2e used an ignored temporary Playwright config bound to this exact worktree on port 3100 because port 3000 was externally occupied by PID 23748 from `D:\codex-project\web7\.worktrees\slow-paper-crawler`. The unrelated process was not touched.
- Third-review Playwright: 2/2 passed on port 3100; port 3100 was free afterward and the temporary config was removed.
- Third-review scope gate: exactly the registry, research schema, and schema unit test differ from `ce5163c`; runtime, package, lockfile, and tracked Playwright configuration are unchanged.

## Self-review and concerns

- No Task 2 robots, fetcher, or sitemap modules were created.
- No unrelated Catalog UI or runtime catalog changes were made.
- The runtime concept catalog still references the now-removed generated media paths. This is intentional under the instruction to remove generated media while keeping the runtime catalog unchanged for Task 1; later publication work must replace those records rather than restoring generated media.
- Enabled status reflects one dated direct preflight and must be revalidated by the future crawler before use.
## Fourth reviewer-fix pass

- Replaced enumerated structural action suffixes with fail-closed denied-token prefix matching per path segment.
- Added bidirectional prohibited semantics and actual-collectible accompaniment detection.
- Hardened all six enabled source expressions against included/reversed mutations.
- TDD RED: 1,406 failures out of 2,964 focused cases.
- Focused GREEN: 2,964/2,964; full unit: 3,059/3,059.
- Lint, typecheck, production build, and isolated Playwright on port 3100 (2/2) passed.
- `npm ls` is clean. Cached offline audit reports 0 vulnerabilities; online audit and `npm ping` were unavailable due registry TLS `ECONNRESET`. Package and lock files are unchanged from the prior successful online 0-vulnerability audit.
- Port 3100 and the temporary Playwright config were cleaned. The unrelated web7 process on port 3000 was not touched.
## Fifth reviewer-fix pass

- Removed the UTF-8 BOM and added a native `JSON.parse` compatibility test.
- Added static rejection for explicit denied-route pattern sources and percent-encoded pattern sources.
- Replaced arbitrary collapsed-substring relevance matching with token prefixes, safe composite sequences, and collectible/accompaniment adjacency semantics.
- Added bundled/includes/contains/preloaded/inside source and central-gate coverage while preserving `indices` and `display-material` controls.
- Focused tests: 3,034/3,034; full unit: 3,129/3,129.
- Lint, typecheck, production build, dependency tree, offline audit (0 vulnerabilities), and isolated Playwright on port 3100 (2/2) passed.
- Temporary config removed and port 3100 released.
## Sixth reviewer-fix pass

- Added a bounded, stopword-aware accompaniment window for explicit bundle/include/contain/supply/load URL semantics.
- Preserved negative and capacity controls such as `without-cards` and `with-100-card-capacity`.
- Focused 3,084/3,084; full unit 3,179/3,179; lint, typecheck, build, Playwright 2/2, native JSON, dependency audit and port cleanup passed.
## Seventh reviewer-fix pass

- Added numeric and common English quantity fillers to the bounded accompaniment window.
- Preserved `card-capacity` URL semantics as relevant protection-product metadata.
- Focused 3,117/3,117; full unit 3,212/3,212; lint, typecheck, build and audit passed. UI is unchanged; the immediately prior Playwright 2/2 verification remains applicable.
