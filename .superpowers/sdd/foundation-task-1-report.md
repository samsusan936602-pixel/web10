# Foundation Task 1 Report

## Status

DONE_WITH_CONCERNS

Commit: `27fcd2517c0838bf646c775f71d6194b368770e5 chore: scaffold vaulted static storefront`

## Implementation summary

- Added the pinned static Next.js application manifest, npm scripts, lockfile, static-export configuration, strict TypeScript configuration, ESLint, PostCSS, and Vitest/jsdom harness.
- Added the root layout metadata, bundled Fontsource imports, minimal approved home-page positioning, and an intentionally empty `app/globals.css` so the Task 1 layout import resolves until Task 2 supplies the planned global styles.
- Added a focused Testing Library test for the approved heading and protection-only positioning.
- Added narrow Fontsource ambient declarations and Vitest global type wiring.
- Kept the complete Next core-web-vitals and TypeScript lint rules. The plan's incompatible package pins were corrected, with parent approval, to the latest exact versions supported by the pinned Next lint stack: TypeScript `6.0.3` and ESLint `9.39.5`.
- Retained Next 16.2.10's build-mandated `jsx: "react-jsx"` setting and its generated `.next/dev/types/**/*.ts` include instead of committing a configuration that every build rewrites.

## Files changed

- `package.json`
- `package-lock.json`
- `next.config.ts`
- `tsconfig.json`
- `eslint.config.mjs`
- `postcss.config.mjs`
- `vitest.config.ts`
- `tests/setup.ts`
- `tests/unit/app-shell.test.tsx`
- `app/layout.tsx`
- `app/page.tsx`
- `app/globals.css`
- `app/fontsource.d.ts`

## Dependency installation

The initial verbatim pins produced npm peer-override warnings and exposed two runtime incompatibilities during verification:

1. TypeScript `7.0.2` was outside `typescript-eslint@8.64.0`'s declared `>=4.8.4 <6.1.0` range and crashed lint while reading the removed `ts.Extension` API.
2. ESLint `10.7.0` was outside the pinned React/import/a11y plugins' ESLint 9 ranges and crashed `react/display-name` because ESLint 10 changed the rule-context API.

Registry queries confirmed TypeScript `6.0.3` and ESLint `9.39.5` as the latest exact compatible releases. After applying those approved corrections, the final lockfile install completed with exit 0:

```text
$ npm install --ignore-scripts

added 31 packages, removed 21 packages, changed 8 packages, and audited 585 packages in 52s

168 packages are looking for funding
  run `npm fund` for details

2 moderate severity vulnerabilities

To address all issues (including breaking changes), run:
  npm audit fix --force

Run `npm audit` for details.
```

Installed compatibility versions were confirmed:

```text
$ npm ls eslint typescript --depth=0
vaulted-storefront@0.1.0 D:\codex-project\web10\.worktrees\vaulted-storefront
├── eslint@9.39.5
└── typescript@6.0.3
```

## RED

Command:

```text
npm test -- tests/unit/app-shell.test.tsx
```

Exact output (exit 1):

```text
> vaulted-storefront@0.1.0 test
> vitest run tests/unit/app-shell.test.tsx


 RUN  v4.1.10 D:/codex-project/web10/.worktrees/vaulted-storefront

 ❯ tests/unit/app-shell.test.tsx (0 test)

⎯⎯⎯⎯⎯⎯ Failed Suites 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/app-shell.test.tsx [ tests/unit/app-shell.test.tsx ]
Error: Failed to resolve import "@/app/page" from "tests/unit/app-shell.test.tsx". Does the file exist?
  Plugin: vite:import-analysis
  File: D:/codex-project/web10/.worktrees/vaulted-storefront/tests/unit/app-shell.test.tsx:2:21
  1  |  import { render, screen } from "@testing-library/react";
  2  |  import HomePage from "@/app/page";
     |                        ^
  3  |  it("renders the approved brand and positioning", () => {
  4  |  render(<HomePage />);
 ❯ TransformPluginContext._formatLog node_modules/vitest/node_modules/vite/dist/node/chunks/node.js:30366:39
 ❯ TransformPluginContext.error node_modules/vitest/node_modules/vite/dist/node/chunks/node.js:30363:14
 ❯ normalizeUrl node_modules/vitest/node_modules/vite/dist/node/chunks/node.js:27393:18
 ❯ node_modules/vitest/node_modules/vite/dist/node/chunks/node.js:27456:30
 ❯ TransformPluginContext.transform node_modules/vitest/node_modules/vite/dist/node/chunks/node.js:27424:4
 ❯ EnvironmentPluginContainer.transform node_modules/vitest/node_modules/vite/dist/node/chunks/node.js:30151:14
 ❯ loadAndTransform node_modules/vitest/node_modules/vite/dist/node/chunks/node.js:20098:26

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed (1)
      Tests  no tests
   Start at  18:07:50
   Duration  4.50s (transform 124ms, setup 794ms, import 0ms, tests 0ms, environment 3.01s)
```

This was the expected failure because `app/page.tsx` intentionally did not exist yet. The resolver failed on exactly the wished-for page module, proving the test preceded the implementation.

## GREEN

After adding the minimal root page/layout and final compatible harness configuration, the focused command was rerun.

Command:

```text
npm test -- tests/unit/app-shell.test.tsx
```

Exact output (exit 0):

```text
> vaulted-storefront@0.1.0 test
> vitest run tests/unit/app-shell.test.tsx


 RUN  v4.1.10 D:/codex-project/web10/.worktrees/vaulted-storefront


 Test Files  1 passed (1)
      Tests  1 passed (1)
   Start at  18:33:22
   Duration  6.08s (transform 101ms, setup 354ms, import 289ms, tests 430ms, environment 4.26s)
```

## Final verification

Windows PowerShell 5.1 cannot parse `&&`, so the exact requested short-circuit chain was executed through `cmd.exe`.

Command:

```text
cmd /d /s /c "npm run typecheck && npm run lint && npm run build"
```

Exact post-commit output (exit 0):

```text
> vaulted-storefront@0.1.0 typecheck
> tsc --noEmit


> vaulted-storefront@0.1.0 lint
> eslint .


> vaulted-storefront@0.1.0 build
> next build

▲ Next.js 16.2.10 (Turbopack)

  Creating an optimized production build ...
✓ Compiled successfully in 8.5s
  Running TypeScript ...
  Finished TypeScript in 14.0s ...
  Collecting page data using 4 workers ...
  Generating static pages using 4 workers (0/3) ...
✓ Generating static pages using 4 workers (3/3) in 2.2s
  Finalizing page optimization ...

Route (app)
┌ ○ /
└ ○ /_not-found


○  (Static)  prerendered as static content
```

Artifact check:

```text
out/index.html=True
bytes=5637
trackedDiffExit=0
```

The full test command was also run in the final configuration:

```text
$ npm test

> vaulted-storefront@0.1.0 test
> vitest run

 RUN  v4.1.10 D:/codex-project/web10/.worktrees/vaulted-storefront

 Test Files  1 passed (1)
      Tests  1 passed (1)
```

## Self-review

- Reviewed the full staged diff excluding only the mechanically generated lockfile body; all 13 committed paths are task-scoped.
- `git diff --cached --check` reported no whitespace errors before commit.
- `git show --check HEAD` reported no committed whitespace errors after commit.
- The manifest and lockfile agree on all direct versions; `npm ls --depth=0` exits 0 with the expected dependency set.
- Static-export options are present (`output: "export"`, trailing slashes, unoptimized images, strict mode).
- The focused test asserts the approved brand heading and protection-only positioning against the real page component.
- The build output contains the approved text and metadata, and the exported root exists.
- A post-build `git diff --exit-code HEAD --` returned 0, confirming Next no longer rewrites committed tracked configuration.

## Concerns

- The task plan's TypeScript `7.0.2` and ESLint `10.7.0` pins were not usable with the pinned `eslint-config-next@16.2.10` dependency graph. They were changed, with parent approval, to TypeScript `6.0.3` and ESLint `9.39.5` rather than disabling or suppressing real TypeScript/Next linting.
- Next 16.2.10 treats `jsx: "react-jsx"` as mandatory and adds `.next/dev/types/**/*.ts`; these differ from the brief's older `jsx: "preserve"` snippet but avoid a dirty tracked file on every build.
- npm reports two moderate transitive vulnerabilities. No forced audit fix was applied because it could introduce breaking, out-of-scope dependency changes.
- The brief did not include a `.gitignore`. Generated `.next/`, `node_modules/`, `out/`, `next-env.d.ts`, and `tsconfig.tsbuildinfo` remain untracked in this isolated worktree; none were committed. `out/index.html` was intentionally retained as verification evidence.
- `app/globals.css` is intentionally empty for Task 1. Task 2 is expected to populate it with the approved global tokens/styles.

## Review fix evidence (2026-07-14)

This section supersedes the generated-artifact and npm-audit concerns above.

### Generated artifact cleanup and ignores

Before deletion, the cleanup script resolved and printed every target and verified each absolute path began with the isolated worktree root `D:\codex-project\web10\.worktrees\vaulted-storefront\` (case-insensitive). The exact containment evidence was:

```text
ISOLATED_WORKTREE=D:\codex-project\web10\.worktrees\vaulted-storefront
CONTAINMENT_CONFIRMED=5/5
.next                D:\codex-project\web10\.worktrees\vaulted-storefront\.next                          True Directory
node_modules         D:\codex-project\web10\.worktrees\vaulted-storefront\node_modules                   True Directory
out                  D:\codex-project\web10\.worktrees\vaulted-storefront\out                            True Directory
next-env.d.ts        D:\codex-project\web10\.worktrees\vaulted-storefront\next-env.d.ts                  True File
tsconfig.tsbuildinfo D:\codex-project\web10\.worktrees\vaulted-storefront\tsconfig.tsbuildinfo           True File
```

Deletion used PowerShell `Remove-Item -LiteralPath <resolved-absolute-path> -Recurse -Force` only after all five checks passed. A bounded retry was required for a transient Windows access-denied while removing `node_modules`; the referenced nested file was already gone on inspection, no Node process command line referenced this worktree, and the next PowerShell pass completed with `ERRORS=0`. Final evidence before reinstall:

```text
D:\codex-project\web10\.worktrees\vaulted-storefront\.next exists=False
D:\codex-project\web10\.worktrees\vaulted-storefront\node_modules exists=False
D:\codex-project\web10\.worktrees\vaulted-storefront\out exists=False
D:\codex-project\web10\.worktrees\vaulted-storefront\next-env.d.ts exists=False
D:\codex-project\web10\.worktrees\vaulted-storefront\tsconfig.tsbuildinfo exists=False
```

`.gitignore` now contains `.next/`, `node_modules/`, `out/`, `next-env.d.ts`, and `tsconfig.tsbuildinfo`. Exact rule verification command and output:

```text
$ git check-ignore -v .next next-env.d.ts node_modules out tsconfig.tsbuildinfo
.gitignore:4:.next/ .next
.gitignore:7:next-env.d.ts next-env.d.ts
.gitignore:5:node_modules/ node_modules
.gitignore:6:out/ out
.gitignore:8:tsconfig.tsbuildinfo tsconfig.tsbuildinfo
exit=0
```

### Next type generation before TypeScript

`package.json` now defines `pretypecheck` as `next typegen`; npm therefore runs it automatically before `typecheck` (`tsc --noEmit`). The verification started without any previously generated Next/TypeScript artifacts:

```text
$ npm run typecheck
PRE_TYPECHECK_NEXT_ENV=False
PRE_TYPECHECK_NEXT_TYPES=False
PRE_TYPECHECK_TSCACHE=False

> vaulted-storefront@0.1.0 pretypecheck
> next typegen

Generating route types...
✓ Types generated successfully

> vaulted-storefront@0.1.0 typecheck
> tsc --noEmit

TYPECHECK_EXIT=0
POST_TYPECHECK_NEXT_ENV=True
POST_TYPECHECK_NEXT_TYPES=True
POST_TYPECHECK_TSCACHE=True
```

`next-env.d.ts` remains generated and ignored; it is not tracked.

### PostCSS advisory resolution

Initial commands:

```text
$ npm ls postcss --all
next@16.2.10 -> postcss@8.4.31
top-level/vite/tailwind -> postcss@8.5.19

$ npm audit --json
postcss GHSA-qx2v-qp2m-jg93, affected <8.5.10
nodes: node_modules/next/node_modules/postcss
2 moderate vulnerabilities
exit=1
```

A first experimental nested `next > postcss` override was rejected because npm retained `8.4.31` and `npm ls` marked it invalid against the requested override. That form was removed. The accepted targeted resolution is a single `"postcss": "8.5.19"` override, matching the existing direct pin and deduplicating all consumers without changing Next.

Fresh install evidence:

```text
$ npm install
added 581 packages, and audited 582 packages in 3m
167 packages are looking for funding
found 0 vulnerabilities
exit=0
```

Dependency and security verification:

```text
$ npm ls next postcss --all
next@16.2.10 -> postcss@8.5.19 deduped
@tailwindcss/postcss@4.3.2 -> postcss@8.5.19 deduped
vitest@4.1.10 / vite@8.1.4 -> postcss@8.5.19 deduped
postcss@8.5.19 overridden
exit=0

$ npm ls --depth=0
next@16.2.10
postcss@8.5.19 overridden
exit=0 (no invalid packages or peer conflicts)

$ npm audit --json
vulnerabilities: 0 total (0 info, low, moderate, high, critical)
exit=0
```

The lockfile has no `node_modules/next/node_modules/postcss` entry and records top-level PostCSS `8.5.19`; Next remains pinned at `16.2.10`.

### Review-fix verification

Commands were run separately in the requested order:

```text
$ npm test -- tests/unit/app-shell.test.tsx
Test Files  1 passed (1)
Tests       1 passed (1)
exit=0

$ npm test
Test Files  1 passed (1)
Tests       1 passed (1)
exit=0

$ npm run typecheck
next typegen: Types generated successfully
tsc --noEmit
exit=0

$ npm run lint
eslint .
exit=0

$ npm run build
Next.js 16.2.10 (Turbopack)
Compiled successfully
Generating static pages (3/3)
Route /: Static
exit=0
```

Artifact evidence:

```text
OUT_INDEX=D:\codex-project\web10\.worktrees\vaulted-storefront\out\index.html
OUT_INDEX_EXISTS=True
OUT_INDEX_BYTES=5637
```

Pre-commit tracked status was limited to the three review-fix files:

```text
 M .gitignore
 M package-lock.json
 M package.json
```

Generated status was ignored as intended:

```text
!! .next/
!! next-env.d.ts
!! node_modules/
!! out/
!! tsconfig.tsbuildinfo
```

`git diff --check` exited 0, and there were no tracked changes outside `.gitignore`, `package.json`, and `package-lock.json`.

### Review-fix commit and post-commit self-review

```text
commit f845b69a6d4d9f396e834e4236dcba54db8b1bc4
f845b69 fix: harden generated artifact handling
3 files changed, 15 insertions(+), 50 deletions(-)
```

Fresh post-commit gate command sequence:

```text
$ npm test -- tests/unit/app-shell.test.tsx
$ npm test
$ npm run typecheck
$ npm run lint
$ npm run build
POST_COMMIT_GATE_EXIT=0
```

Observed results: focused tests `1/1`, full tests `1/1`, `next typegen` succeeded before `tsc --noEmit`, ESLint exited 0, and Next 16.2.10 compiled and generated all `3/3` static pages. `out/index.html` still existed at 5637 bytes.

Final dependency/security commands:

```text
$ npm ls next postcss --all
NPM_LS_EXIT=0
next@16.2.10 -> postcss@8.5.19 deduped

$ npm audit --json
vulnerabilities: 0 total
exit=0
```

One intervening audit request encountered a transient registry TLS disconnect; retrying the same command immediately returned the zero-vulnerability report above. No package or source change was made between attempts.

Final Git self-review:

```text
$ git show --check --stat --oneline HEAD
f845b69 fix: harden generated artifact handling
GIT_SHOW_CHECK_EXIT=0

$ git status --short
(no output)

$ git status --short --ignored
!! .next/
!! .superpowers/
!! next-env.d.ts
!! node_modules/
!! out/
!! tsconfig.tsbuildinfo

$ git diff --exit-code HEAD --
TRACKED_DIFF_EXIT=0
```

Remaining concern: none for this review fix. The PostCSS advisory is resolved without a Next downgrade or peer conflict, and all generated artifacts are ignored while remaining available for local verification.
