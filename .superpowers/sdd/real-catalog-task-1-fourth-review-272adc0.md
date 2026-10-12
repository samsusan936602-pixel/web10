# Real Catalog Task 1 Fourth Review — `272adc0`

Spec: FAIL  
Quality: FAIL  
Verdict: NEEDS_FIXES

## Important findings

### 1. Structural deny and regex defense allow unseen collapsed route actions

Paths: `src/catalog/research-schema.ts:91`, `:152`, `:262`, `:286`, `:353`.

Both `isDeniedProductPath` and schema pattern defense fail on exact patterns for:

- `/cartclear`, `/cartremove`, `/checkoutcomplete`, `/accountprofile`
- `/adminlogin`, `/cdnassets`, `/recommendationsfeed`, `/reviewslist`
- `/searchresults`, `/en-us/CARTCLEAR`

Fix: fail closed on any path segment beginning with a denied structural route token, rather than enumerating action suffixes. Add unseen action/order/locale/casing mutations to runtime and schema tests.

### 2. Actual-collectible accompaniment and reversed prohibited terms bypass both gates and every enabled source

Paths: `src/catalog/research-schema.ts:122`, `:278`, and all six enabled patterns in `data/catalog/source-registry.json`.

These pass both exported gates and their source regex:

- BCW `/thick-card-sleeves-cards-included`
- Ultra PRO `/products/soft-trading-card-sleeves-cards-included`
- LIGHTHOUSE `/coin-albums-coins-included.html`
- Vault X `/products/4-pocket-binder-cards-included`
- Gamegenic `/product/zip-up-ring-binder-cards-included/`
- Cardboard Gold `/toploader-3x4-for-standard-size-cards-cards-included.html`

Reversed forms `storagegeneric`, `holderpack`, `packsealed`, and `boxdeck` also evade both gates.

Fix: add bidirectional/accompaniment normalization for actual collectibles and order/reversal tests. Remove unrestricted suffixes from source patterns where possible; source regexes themselves must reject these shapes.

## Verified controls

- Relevant controls for all six enabled sources remain allowed and match.
- Both gates are exported pure functions and `isDeniedProductPath` composes the relevance gate.
- Focused 1,448/1,448 and full 1,543/1,543 passed; typecheck/lint/audit passed.
- Canonical sitemap uniqueness, 7/6 registry status, pending rights, absent generated media, and no Task 2/runtime changes remain correct.
