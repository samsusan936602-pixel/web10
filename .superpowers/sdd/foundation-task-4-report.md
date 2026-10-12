# Foundation Task 4 Report

## Status

DONE

Implementation commit: `cb71216fe61d169faf7287ff2b4d243b6ec4fd9f`

## Files

- `app/layout.tsx`
- `src/components/layout/site-header.tsx`
- `src/components/layout/mobile-navigation.tsx`
- `src/components/layout/site-footer.tsx`
- `tests/unit/site-shell.test.tsx`

No F5 files or behaviors were added.

## RED -> GREEN evidence

The required missing-header test was written first and failed because
`@/src/components/layout/site-header` did not exist. Its first implementation check also exposed
that `next/link` normalized `/collections/all/` to `/collections/all` in the Vitest environment;
the exact trailing-slash assertion remained unchanged and drove the static-anchor correction.

Subsequent focused cycles each failed for the missing behavior before production changes:

- Mobile dialog module/open state: missing module -> dialog and expanded trigger.
- Explicit close: no `Close menu` button -> close control removes the dialog.
- Mobile routes: no Mobile navigation landmark -> semantic nav with exact export hrefs.
- Escape: dialog remained mounted -> scoped key listener closes it.
- Scroll lock/restore: body retained `overflow: clip` while open -> `hidden` while open and exact prior value restored.
- Focus return: focus fell to `body` -> open-to-closed transition returns focus to Menu.
- Focus containment: Menu retained focus -> Close receives initial focus and Tab/Shift+Tab wrap at both dialog boundaries.
- Navigation activation: dialog remained mounted -> activating a mobile link closes it.
- Header wiring: no Menu trigger -> mobile navigation added while Search and Cart remain single links outside the dialog.
- Footer: missing module -> semantic Customer service and Legal navigation.
- Root shell: skip link was absent -> header, focusable skip target, children and footer wired into static markup.

The Strict Mode open-dialog unmount regression additionally confirms body overflow restoration.
Listener removal and style restoration share the same effect cleanup, with no test-only production
probe.

## Verification

- `npm test -- tests/unit/site-shell.test.tsx`: 1 file passed, 13 tests passed.
- `npm test`: 4 files passed, 19 tests passed.
- `npm run typecheck`: Next route types generated; `tsc --noEmit` exited 0.
- `npm run lint`: exited 0 with no warnings or errors after changing the existing home route to `next/link`.
- `npm run build`: Next.js 16.2.10 production build compiled successfully and exited 0.
- `out/index.html`: exists at 11,526 bytes. Direct checks passed for the skip link and target,
  header, footer, approved protection-only copy, Customer service label, and trailing-slash Shop,
  Search and Cart hrefs.
- `git diff --cached --check`: no whitespace errors before commit (Git emitted only the repository's
  expected LF-to-CRLF working-copy notices).
- Final tracked worktree status after commit: clean on `codex/vaulted-storefront`.

## Self-review and plan notes

- Search and Cart each have one DOM instance and remain outside the full-screen mobile dialog;
  Account is desktop-only in Utilities and is available inside Mobile navigation.
- The dialog closes with its button, Escape or a navigation activation; traps both Tab directions;
  locks and restores scrolling; and returns focus without relying on effect teardown, avoiding
  Strict Mode rehearsal focus regressions.
- Static shell links author trailing slashes directly. The existing `/` route uses `next/link` to
  satisfy the Next lint rule; future F5+ routes use native anchors because Vitest's `next/link`
  normalization removed their required trailing slash. The generated static HTML preserves all
  required hrefs.
- The root skip target remains the plan's focusable `div` because individual pages, including the
  current home page, own their semantic `main`; this avoids nested main landmarks.
- All visible claims stay within the approved protection/storage/display positioning.

## Concerns

No blocking F4 concern. The destination pages linked by this shell are intentionally outside F4
and are not generated yet; their implementation remains for later plan tasks.

## Review fixes for `cb71216`

Review-fix commit: `0047ec9abd2defe014c1408aa642fee7a1667e44`

Both Important review findings were addressed without starting F5 or changing dependencies.

### Fixes

- `tests/setup.ts` now sets `process.env.__NEXT_TRAILING_SLASH = "true"` before test modules load,
  matching the production `trailingSlash: true` behavior used by Next's `Link` implementation.
- Every internal route in `SiteHeader`, `MobileNavigation` and `SiteFooter` now renders through
  `next/link`; no native internal anchor remains in those components. Exact trailing-slash href
  assertions are unchanged.
- Mobile navigation now records a close reason. Explicit Close and Escape use `dismiss`, restoring
  focus to Menu only while the trigger is still connected. Link activation uses `navigation`,
  closes the dialog and leaves destination focus management untouched.
- Existing scroll restoration, two-way focus trapping, initial dialog focus, navigation closure,
  and Strict Mode open-dialog unmount cleanup remain covered.

### Review RED -> GREEN evidence

The first focused run after adding the review regressions failed with 5 failures and 8 passes:

- Header, mobile navigation and footer each failed the tracked-real-`next/link` assertion because
  their native anchors did not carry the test wrapper's `data-next-link` marker.
- Navigation activation failed because Menu received focus instead of the simulated destination.
- The disconnected-trigger regression failed because the detached Menu button's `focus` method
  was called once.

After the minimal production changes, `npm test -- tests/unit/site-shell.test.tsx` passed all
13 focused tests. Separate tests prove explicit Close restoration, Escape restoration,
navigation no-restoration, and the disconnected-trigger guard.

### Review-fix verification

- `npm test -- tests/unit/site-shell.test.tsx`: 1 file passed, 13 tests passed.
- `npm test`: 4 files passed, 19 tests passed.
- `npm run typecheck`: Next route types generated and `tsc --noEmit` exited 0.
- `npm run lint`: exited 0 with no warnings or errors.
- `npm run build`: Next.js 16.2.10 production build and static export exited 0.
- `out/index.html`: exists at 11,554 bytes; all 15 expected route hrefs are present, every
  non-root internal anchor has a trailing slash, and the skip target, header, footer, approved
  protection copy and Customer service landmark remain in the production output.
- `rg -n "<a(?:\\s|>)"` across the three layout components returned no matches.
- `git diff --check`: exited 0; Git emitted only the repository's expected LF-to-CRLF
  working-copy notices.
- `npm audit` was not run because neither dependency manifest was touched.

### Review-fix self-review and remaining concerns

- The link-identity regression wrapper delegates to the real Next `Link`, so the same tests still
  exercise its production-mirroring trailing-slash normalization rather than substituting an
  anchor-only mock.
- Close reason is transient ref state, avoiding an extra render and preserving effect cleanup
  ordering. Scroll unlock occurs in the open effect cleanup before any conditional focus return.
- No blocking F4 concern remains. As before, linked destination pages are intentionally outside
  F4 and will be generated by later plan tasks.
