# VAULTED design QA

Date: 2026-07-17

Reference:
`C:\Users\app\.codex\generated_images\019f6aa8-2ee8-7380-ad50-43ce59d79901\call_LlRq4yfUs62PvWMvmA8nYANG.png`

Implementation captures:

- `output/playwright/vaulted-home-desktop-final.png`
- `output/playwright/vaulted-home-mobile-final.png`
- `output/playwright/vaulted-design-comparison.png`

## Comparison result

The reference and the implementation were inspected together in
`output/playwright/vaulted-design-comparison.png`.

- Typography: the editorial display/body hierarchy is preserved. Headings wrap cleanly and
  remain legible on the 390 px mobile capture.
- Spacing and layout: the implementation keeps the reference's broad white space, ruled
  five-column category entry, editorial product row, split education section and dense footer.
  The five category cells share a consistent internal grid and baseline.
- Viewport resilience: Playwright passed horizontal-overflow checks at 320, 375, 768, 1280 and
  1440 px. Desktop and mobile captures show no clipped controls or overlapping content.
- Colors and surfaces: warm white, archive paper, sage, clay and ultraviolet are used as
  restrained editorial fields. The implementation avoids the rejected near-black card wall.
- Image quality: every visible product image is an approved localized catalog asset. No fake
  collectible imagery, placeholder art, CSS illustration or inline SVG substitute is used.
- Copy and content: the homepage reads as a brand storefront rather than a product-detail hero.
  Product, material, compatibility, care and launch-readiness language stays within the known
  catalog and demo configuration.
- Icons: Lucide icons use a consistent stroke family and align with labels and tap targets.
- States and interactions: search, product navigation, add-to-cart, cart updates, local demo
  account flows, consent choices, empty states and recovery routes are exercised in Playwright.
- Accessibility: the tested pages have no serious axe violations; focus, labels, landmarks,
  alt text, reduced motion and practical touch targets are implemented.

## Intentional differences

- The reference contains a composite lifestyle scene that cannot be reproduced with invented
  product imagery. The implementation instead composes only real, source-authorized localized
  product media inside a restrained archive-paper field.
- The implementation expands the header and footer beyond the initial reference to satisfy the
  requested search, account, cart, help, policy and audit-navigation requirements.
- Unsupported launch claims and payment marks are omitted. Launch-dependent shipping, returns
  and legal facts are clearly identified as needing real operator configuration.

No blocking visual, responsive, accessibility or interaction mismatch remains in the reviewed
homepage state.

final result: passed

---

## Footer payment marks — 2026-07-17

Source visual truth:
`C:\Users\app\AppData\Local\Temp\codex-clipboard-efb349ee-9692-482d-925f-c8831039f057.png`

Implementation evidence:

- `output/playwright/vaulted-footer-payment-desktop.png` — 1440 px desktop footer region
- `output/playwright/vaulted-footer-payment-mobile.png` — 390 px mobile footer region
- `output/playwright/vaulted-footer-payment-comparison.png` — focused source/implementation comparison

State: homepage footer, privacy banner dismissed, local demo payment connections inactive.

**Findings and comparison history**

- [P2, fixed] The first implementation used an oversized, heavy payment heading and undersized
  marks, making the group look inserted after the footer was designed. The heading was reduced
  to the footer's eyebrow scale, badge height increased from 32 px to 36 px, and brand marks were
  enlarged.
- [P2, fixed] Payment status copy was separated from its related marks and competed with the
  copyright line. It now sits directly beneath the marks, leaving copyright, payment information
  and back-to-top as three clear desktop columns.
- Post-fix evidence shows balanced desktop alignment and a clean mobile stack without horizontal
  overflow. The black circular `N` visible in local mobile development is the Next.js development
  indicator and is not part of the production interface.

**Required fidelity surfaces**

- Fonts and typography: the compliance label uses the existing 10 px footer eyebrow style; the
  disclosure remains readable without competing with navigation headings.
- Spacing and layout: the five 56 × 36 px badges use an 8 px gap, center as a group on desktop,
  and wrap naturally on narrow screens.
- Colors and tokens: the warm footer surface, white badge fill and restrained border match the
  existing archive palette. Brand icons retain recognizable brand colors.
- Image and icon quality: marks come from the maintained React Icons Simple Icons set; no CSS
  drawing, inline handcrafted SVG, emoji or ordinary text substitute is used.
- Copy and content: `Planned payment methods` and the visible inactive-demo disclosure avoid a
  false claim that checkout is already connected.

No focused-region P0, P1 or P2 finding remains. A full-page comparison was unnecessary because
the requested change is isolated to the footer metadata region; the focused source and desktop
capture show the relevant spacing, assets, hierarchy and status copy at readable scale.

final result: passed
