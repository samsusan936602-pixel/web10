# Real Catalog Task 3 Implementation Report

- Base: `9a211ef07231e5ae94f5fdb4a67943d744322050`
- Scope: factual Product JSON-LD and reviewed HTML fact parsing only
- RED: focused Vitest exited 1 on the expected missing `scripts/catalog/discovery/json-ld` module
- GREEN: focused Vitest passed 11/11
- Fixtures: two invented, owned HTML documents; no vendor prose, copied claims, or image bytes
- Network/filesystem: parsers make no requests, download no media, and write no files
- Fail closed: verified SKU/MPN required; strict USD cents; bounded JSON-LD work; unsafe media and malicious keys rejected; specification/variant conflicts rejected

## Verification

- Focused Vitest: 11/11 passed
- Full Vitest: 9 files, 3,269/3,269 passed before the final fixture-only assertion refinement
- TypeScript: exit 0
- ESLint: exit 0
- Prettier exact-scope check: exit 0
- Next production build: compiled successfully and produced a fresh `.next/BUILD_ID`
- Isolated Playwright on port 3102: 2/2 passed; temporary config/server removed and ports 3102/4210 verified free
- `npm audit --audit-level=high`: 0 vulnerabilities
- `npm ls --all`: exit 0; only platform/feature optional dependencies reported as unmet

## Scope audit

- Commit contains only the two parser modules, two owned fixtures, and one unit test.
- No normalization, relevance classification, deduplication, catalog export, media download, runtime, or package changes.
- Commit: `e7c99ad48351171a49caff1d5ba4f788b60d4b45` (`feat: parse factual product pages`)

## Review fixes

- RED: 16 focused tests produced five required failures for arbitrary fact labels, compound prohibited DOM, distinct Product identities, nested excluded text, and distinct reviewed HTML SKUs; two additional controls failed for acronym-style `FAQAccordion` and invalid `101% UV blocking`.
- Product and variant `additionalProperty` values now pass an explicit normalized factual-label allowlist, semantic denylist, bounded-value gate, factual UV gate, and canonical conflict detection.
- Review, rating, testimonial, UGC, FAQ, recommendation, customer-photo, user-content, and related-product DOM is removed using camel-case/acronym-aware class/id/data semantics before JSON-LD, specifications, and SKU parsing.
- Multiple distinct non-excluded Product identities and multiple distinct reviewed HTML SKUs now fail closed; excluded recommendation/review identities cannot win.
- GREEN: focused 16/16; full Vitest 9 files and 3,274/3,274; typecheck, lint, Prettier, audit, dependency tree, fresh production build, and isolated Playwright all pass. Playwright's `.last-run.json` recorded `passed` with no failed tests; the temporary config/results/server were removed and port 3102 is free.
- Review-fix scope modifies only the two parser modules and the existing unit test; fixtures, runtime, packages, network, and media handling are unchanged.
- Review-fix commit: `f61469186aebbbae659017ba0822ac7393613aca` (`fix: harden factual product parsing`)
