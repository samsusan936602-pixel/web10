# Real Catalog Task 1 Re-review Package

Review `5980d863f42e699fb0814d75524fbe3f8745114d4..eb0de08d348c2655b1bbbbeed3ea6a80a493af91` in `D:\codex-project\web10\.worktrees\vaulted-storefront` against:

- the Global Constraints and Task 1 of `docs/superpowers/plans/2026-07-15-vaulted-real-catalog-discovery.md`;
- the prior review findings in `.superpowers/sdd/real-catalog-task-1-review-e0f5468.md`;
- the latest implementation report in `.superpowers/sdd/real-catalog-task-1-report.md`.

The review must verify the complete Task 1 result, not merely the latest patch. Re-test these prior findings adversarially:

1. duplicate sitemap roots, including canonically equivalent URLs, are rejected;
2. product regexes are valid and fully anchored, and cannot authorize the mandatory denied-path matrix;
3. an exported central deny policy exists for Task 2 and rejects nested, locale-prefixed, malformed, transactional, account, search, reviews/UGC, recommendation, API/admin/CDN paths;
4. BCW first-stage URL rules reject unrelated phone/tablet/record/photo/poster/magazine/generic storage/game products and arbitrary coin/stamp matches, while reviewed relevant product families still pass.

Also confirm generated media remains absent, rights remain fail-closed, exactly seven reviewed sources exist with only six enabled, no Task 2/runtime changes leaked in, dependencies are exact/clean, and the tests/typecheck pass.

Report `Spec: PASS|FAIL`, `Quality: PASS|FAIL`, `Verdict: APPROVED|NEEDS_FIXES`, then Critical/Important/Minor findings with exact paths and reproducible evidence.
