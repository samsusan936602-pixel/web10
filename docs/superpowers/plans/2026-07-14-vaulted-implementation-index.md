# VAULTED Storefront Implementation Plan Set

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Deliver the approved VAULTED Obsidian Archive storefront as a fully interactive static frontend, plus a separately testable authorized catalog-ingestion pipeline.

**Architecture:** The work is split into five sequential plans so each subsystem has its own test and review gate. The Next.js application uses static export, local adapters, typed domain contracts, and generated or licensed local media; later Shopify or custom APIs replace adapters without changing page components.

**Tech Stack:** Node.js 24 LTS, npm 11, Next.js 16.2.10 App Router, React 19.2.7, TypeScript 7.0.2, Tailwind CSS 4.3.2, Zustand 5.0.14, Zod 4.4.3, Motion 12.42.2, Vitest 4.1.10, Playwright 1.61.1, axe-core 4.12.1.

## Global Constraints

- Working brand name is `VAULTED` unless the user supplies a replacement before implementation.
- Use `output: 'export'` and emit deployable files to `out/`; do not add server actions, cookies, request-dependent route handlers, rewrites, middleware, or runtime-only image optimization.
- Dark brand surfaces use `#0A0B0D` and `#15181D`; commerce surfaces use `#F5F2EA` and `#FBFAF6`; primary accent is `#7C5CFF`; technical highlight is `#78E8FF`.
- Use Instrument Serif for display copy and Manrope for navigation, body, prices, specifications, controls, and policy text.
- The frontend must never create a real account, charge a card, send email, create an order, calculate live tax, or claim a real transaction occurred.
- Do not sell or depict cards, blind boxes, random packs, raffles, breaks, auctions, or gambling-like mechanics.
- Do not bypass access controls, remove watermarks, hotlink images, or reuse unlicensed product photography.
- Meet the design spec at `docs/superpowers/specs/2026-07-14-vaulted-collectibles-store-design.md`.
- Target WCAG 2.2 AA; automated axe results supplement rather than replace manual keyboard, zoom, screen-reader, and reduced-motion checks.
- Preserve a clean commit after every task; do not combine tasks into one commit.

---

## Plan Order

| Order | Plan | Entry condition | Exit condition |
|---|---|---|---|
| 1 | `2026-07-14-vaulted-foundation.md` | Approved design spec | Static app shell, tokens, primitives, repositories, tests and `out/` build work |
| 2 | `2026-07-14-vaulted-catalog.md` | Foundation plan complete | Home, collections, search and product detail routes work with validated local products |
| 3 | `2026-07-14-vaulted-commerce.md` | Catalog plan complete | Cart, demo auth, account and demo checkout flows work and persist safely |
| 4 | `2026-07-14-vaulted-compliance-quality.md` | Commerce plan complete | Policies, consent, accessibility, motion, SEO, performance and full QA gates pass |
| 5 | `2026-07-14-vaulted-ingestion.md` | Stable product schema from plan 2 | Authorized-source ingestion fixtures validate, normalize, inspect images and export catalog JSON |

## Interface Ownership

- Plan 1 owns `CatalogRepository`, `CartGateway`, `AuthGateway`, `CheckoutGateway`, `ConsentGateway` and browser-storage primitives.
- Plan 2 owns `Product`, `ProductVariant`, `CatalogQuery`, `CatalogResult` and the canonical catalog JSON.
- Plan 3 owns `Cart`, `CartLine`, `DemoSession`, `CheckoutDraft` and `CheckoutReceipt`.
- Plan 4 owns `SiteConfig`, `ConsentState`, production legal validation and QA fixtures.
- Plan 5 consumes the Plan 2 product schema and produces `src/data/catalog.generated.json`; it must not change storefront-facing type names.

## Approved-Spec Coverage

| Design spec area | Owning plan and task |
|---|---|
| Product goal, audiences, allowed/excluded scope | Index constraints; Catalog Tasks 1 and 7; Ingestion Task 4 |
| Obsidian Archive color, type, grid and imagery | Foundation Tasks 2–4; Catalog Tasks 2 and 4 |
| Navigation, home, guide and journal | Foundation Task 4; Catalog Task 4 |
| Categories, search, filters and empty results | Catalog Tasks 3, 5 and 7 |
| Product detail, variants, specifications and image fallback | Catalog Tasks 1, 2 and 6; Compliance Task 6 |
| Cart, persistence fallback and catalog-change confirmation | Commerce Tasks 1, 2 and 7 |
| Demo login, registration, recovery and account | Commerce Tasks 3, 4 and 7 |
| Three-step demo checkout and success state | Commerce Tasks 5–7 |
| Complete policy center and Colorado-aware privacy choices | Compliance Tasks 1–3 |
| Brand/commerce motion and reduced motion | Compliance Task 4 |
| Static export, adapter boundaries and canonical data | Foundation Tasks 1, 5 and 6; Catalog Tasks 1 and 3 |
| Authorized crawl, normalization, dedupe, rights and media review | Ingestion Tasks 1–7 |
| Colorado pricing/tax/fee launch gates | Commerce Tasks 2, 5 and 6; Compliance Tasks 1, 2 and 6 |
| Accessibility, performance, SEO and structured data | Compliance Tasks 4–6 |
| Runtime errors, 404, storage failure and recovery | Foundation Task 5; Catalog Tasks 4 and 5; Commerce Tasks 1, 2 and 6; Compliance Task 6 |
| Final acceptance and no broken internal links | Each plan's final task; index full-story verification |

## Full-Story Verification

- [ ] **Step 1: Verify every plan has been executed**

Run:

```powershell
git log --oneline --decorate -30
```

Expected: task commits from all five plans appear in order with no uncommitted application files.

- [ ] **Step 2: Run the complete quality gate**

Run:

```powershell
npm run qa
```

Expected: lint, typecheck, unit tests, static build, production-policy validation in demo-safe mode, and Playwright tests all exit 0.

- [ ] **Step 3: Verify the static artifact**

Run:

```powershell
Test-Path out\index.html
Get-ChildItem out -Recurse -File | Measure-Object
```

Expected: `True` and a non-zero file count; product, collection, search, account, checkout and policy routes exist as static HTML.

- [ ] **Step 4: Perform manual acceptance**

Use viewports `375x812`, `768x1024`, `1280x800` and `1440x1024`. Complete keyboard-only navigation, add a variant to cart, register a demo user, finish demo checkout, open privacy choices, enable reduced motion, zoom to 200%, and confirm no horizontal overflow, inaccessible traps, hidden fees, real-payment language, or random-product mechanics.

- [ ] **Step 5: Commit the verified plan-set completion note**

Create `docs/verification/2026-07-14-vaulted-release-check.md` containing the exact commands, exit codes, tested viewports and any accepted limitations, then run:

```powershell
git add docs/verification/2026-07-14-vaulted-release-check.md
git commit -m "docs: record vaulted release verification"
```

Expected: one documentation-only commit and a clean `git status --short`.
