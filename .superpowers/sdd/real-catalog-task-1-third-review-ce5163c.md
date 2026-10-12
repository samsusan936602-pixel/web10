# Real Catalog Task 1 Third Review — `ce5163c`

Spec: FAIL  
Quality: FAIL  
Verdict: NEEDS_FIXES

## Important findings

### 1. Central denied-route policy and regex defense matrix remain bypassable through alternate delimiters

Paths: `src/catalog/research-schema.ts:53`, `:87`, `:186`.

`isDeniedProductPath` returns false and the registry schema accepts authorizing patterns for:

- `/cart-add`
- `/checkout_success`
- `/account~settings`
- `/recommendations-v2`
- `/reviews_v2`
- `/customer-photos-v2`
- `/admin-panel`
- `/cdn-shop/files`

Fix: classify denied route tokens across `-`, `_`, `~`, dots, parameters, and version suffixes. Add generated delimiter mutations to both central-policy and schema-defense tests.

### 2. All six enabled source allowlists remain bypassable by collapsed or altered prohibited-term delimiters

Paths: `data/catalog/source-registry.json:10`, `:24`, `:38`, `:52`, `:66`, `:80`.

Every source accepted all 23 tested mutations:

- `phonecase`, `tabletcase`, `photoalbum`, `recordholder`, `posterframe`, `magazinecase`
- `genericstorage`, `appareltee`, `playmatcase`, `dicecase`, `deckbox`
- `randomized`, `mysterybox`, `boosterpack`, `sealedpack`, `packholder`
- `licensedart`, `poke-mon`, `mag-ic`, `yu-gi-ohcards`, `lorcanaset`
- `actualcards`, `with-coins`

Representative accepted paths:

- BCW: `/thick-card-sleeves-phonecase`
- Ultra PRO: `/products/soft-trading-card-sleeves-boosterpack`
- LIGHTHOUSE: `/coin-albums-with-coins.html`
- Vault X: `/products/4-pocket-binder-deckbox`
- Gamegenic: `/product/zip-up-ring-binder-mysterybox/`
- Cardboard Gold: `/toploader-3x4-for-standard-size-cards-licensedart.html`

Fix: avoid unrestricted product-family suffixes, normalize slugs before prohibited-term classification, and generate casing/delimiter/order mutations for every enabled source.

## Verified fixed

- `/cart.js`, `/checkout.php`, path parameters, and single/double/triple percent-encoded product paths are denied.
- Single unreserved percent-encoded and alternate-hex-case sitemap duplicates are rejected.
- Reviewed relevant control paths still match all six enabled sources.
- Focused tests 301/301 and full unit 396/396 passed; typecheck/lint/audit passed.
- Generated media remains absent; registry is seven sources/six enabled; all media rights remain pending.
- No Task 2 or runtime files were added; worktree was clean.
