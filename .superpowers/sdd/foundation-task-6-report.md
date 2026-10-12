# Foundation Task 6 Report

Status: DONE  
Commit: `0b6a9e6` (`test: add foundation browser verification`)

## Scope

- Added `playwright.config.ts` for Desktop Chrome and Pixel 7 projects.
- Added `tests/e2e/foundation.spec.ts` with browser-level checks for the accessible shell landmarks, hero heading visibility, horizontal overflow, console errors, and uncaught page errors.
- Updated `vitest.config.ts` to preserve Vitest's default exclusions while excluding `tests/e2e/**`; without this runner separation, the full QA command imported the Playwright spec as a Vitest suite.
- Did not change dependencies, production code, or begin Catalog work.

## RED evidence

Chromium for Playwright 1.61.1 was already installed, so no browser installation was performed.

The browser spec was created before `playwright.config.ts`, then run with:

```powershell
npm run test:e2e -- tests/e2e/foundation.spec.ts
```

Expected result observed: one failed test at `page.goto("/")` with `Cannot navigate to invalid URL`. This was the intended missing-`baseURL`/web-server configuration RED; no production assertion was fabricated.

## GREEN evidence

Focused verification used `CI=1` so Playwright could not reuse an unrelated server:

```powershell
$env:CI = '1'
npx playwright test tests/e2e/foundation.spec.ts --reporter=list
```

Results:

- `chromium-desktop` / Desktop Chrome: PASS (6.9s)
- `chromium-mobile` / Pixel 7: PASS (16.8s)
- Total: 2 passed (48.0s)
- Post-run port check: `PORT_3000_AFTER=FREE`

## QA evidence

The first full QA run exposed Vitest's default discovery collision with `tests/e2e/foundation.spec.ts`. After the scoped `tests/e2e/**` exclusion, `npx vitest list` reported only the 28 unit tests.

Final verification ran the full project gate with `CI=1`:

```powershell
npm run qa
```

Results:

- ESLint: PASS
- Next route type generation and TypeScript: PASS
- Vitest: 5 files, 28 tests passed
- Next production build: PASS; `/` prerendered as static content
- Playwright: 2 tests passed (15.8s)
- QA exit: `QA_EXIT_CODE=0`
- Post-QA port check: `PORT_3000_AFTER_QA=FREE`
- `out/index.html`: present, 11,554 bytes, and contains `PROTECT WHAT MATTERS.`
- Prettier check for changed config/spec files: PASS
- `git diff --check`: PASS

## Plan nuances and concerns

- `webServer.port` is used for TCP readiness instead of an HTTP readiness URL because the host has `HTTP_PROXY`/`HTTPS_PROXY` set without `NO_PROXY`; the HTTP probe received proxy 502 responses even while Next was ready.
- The browser `baseURL` uses `http://localhost:3000` because Next dev rejected `127.0.0.1` as an HMR origin and emitted a browser console error. The route remains local and deterministic.
- `reuseExistingServer: !process.env.CI` keeps local iteration convenient while strict CI verification owns and terminates its server. All automated evidence above ran with `CI=1`, checked port 3000 before execution, and confirmed it was free afterward.
- Playwright's generated `test-results/.last-run.json` was removed after verification; no process or generated test artifact remained.
- Self-review found no Catalog work, production behavior changes, dependency changes, or duplicated unit-level interaction coverage.

## Review fix: generated Playwright artifacts

- Added repository-root ignore rules for `/test-results/`, `/playwright-report/`, `/blob-report/`, and `/playwright/.cache/`.
- `git check-ignore -v` matched representative files in all four directories to the new `.gitignore` rules.
- Strict owned-server verification: `CI=1 npm run test:e2e -- tests/e2e/foundation.spec.ts` passed both Desktop Chrome and Pixel 7 projects (`2 passed`, exit 0).
- Post-run verification: port 3000 was free and `git status --short` contained only the intended `.gitignore` change before commit.
- No dependency or production-code changes were made for this review fix.
