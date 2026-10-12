# Real Catalog Task 3 Review — `e7c99ad`

Spec: FAIL  
Quality: FAIL  
Verdict: NEEDS_FIXES

## Important findings

1. `additionalProperty` accepts arbitrary review, testimonial, marketing, story, FAQ, and description labels/values as product specs or variant options. Replace with an explicit factual-label allowlist, explicit semantic denylist, bounded factual values, and conflict handling.
2. Recommendation/review exclusion is bypassable. Product JSON-LD inside `.recommendations` can be selected before the canonical product; compound containers such as `.product-recommendations` are missed; nested review text inside reviewed spec cells is included. Remove prohibited subtrees before JSON-LD and spec parsing, recognize compound semantic class/id/data tokens, and fail closed on multiple distinct top-level Product identities.
3. Multiple distinct reviewed HTML `[itemprop="sku"]` values silently use the first. Collect normalized distinct SKUs and reject conflicts, including disagreement with JSON-LD SKU/MPN.

## Verified

- Exact five-file scope; no runtime/package/network/write/export changes.
- Malformed JSON recovery, arrays/nested graph, exact Product type, SKU/MPN requirement, USD cents, variants, media metadata, explicit context, raw schema validation, work bounds, and malicious-key rejection pass.
- Focused 11/11, typecheck, diff-check, and clean worktree passed.
