# Catalog Task 1 Review Package

Base: 0b8e85c3acd3ccc125ec668b72bfb3a2e82688ab
Head: ab3dff0755e4c3cf11a66790796d035ed89c10ce

## Commits
`	ext
ab3dff0 feat: define validated vaulted catalog
`

## Diff stat
`	ext
 .superpowers/sdd/catalog-task-1-report.md | 101 +++++
 package-lock.json                         | 522 ++++++++++++++++++++-
 package.json                              |   2 +
 scripts/seed-catalog.ts                   | 151 ++++++
 src/catalog/product-schema.ts             | 168 +++++++
 src/data/catalog.generated.json           | 732 ++++++++++++++++++++++++++++++
 src/data/catalog.ts                       |   5 +
 tests/unit/product-schema.test.ts         | 230 ++++++++++
 8 files changed, 1908 insertions(+), 3 deletions(-)
`

## Diff
`diff
diff --git a/.superpowers/sdd/catalog-task-1-report.md b/.superpowers/sdd/catalog-task-1-report.md
new file mode 100644
index 0000000..20e56d1
--- /dev/null
+++ b/.superpowers/sdd/catalog-task-1-report.md
@@ -0,0 +1,101 @@
+# Catalog Task 1 Report
+
+Status: DONE
+
+## Scope
+
+- Added the canonical Zod product, variant, category, and catalog schemas with the brief's exact fields, USD integer-cent limits, local media requirements, import evidence rules, generated-concept source rule, and catalog-wide identifier uniqueness.
+- Added a deterministic generator for ten explicitly fictional VAULTED concept fixtures and committed its validated JSON output.
+- Added `src/data/catalog.ts` as the only runtime import boundary for `catalog.generated.json`; the generator writes the JSON but does not import it at runtime.
+- Added the `catalog:seed` package script and exact `tsx` `4.23.1` development dependency.
+- Added no product media and did not begin Catalog Task C2.
+
+## RED evidence
+
+The required schema test was created before `src/catalog/product-schema.ts`, then run with:
+
+```powershell
+npm test -- tests/unit/product-schema.test.ts
+```
+
+Observed result: exit 1 because Vitest could not resolve the missing `@/src/catalog/product-schema` module. This was the expected initial RED.
+
+After the base schema was GREEN, four focused catalog-wide uniqueness tests were added before the corresponding refinement. Their RED result was:
+
+- 1 test passed.
+- 4 tests failed because duplicate product IDs, handles, cross-product variant IDs, and cross-product SKUs were incorrectly accepted.
+
+The approved illustrative inventory correction also used a focused RED. Before changing the seed, the generated-catalog test reported 1 failure and 21 passes because every concept variant was still out of stock instead of using the brief's `in-stock` / `50` demo values.
+
+## GREEN evidence
+
+- Initial minimal schema cycle: 1/1 focused test passed.
+- Catalog uniqueness cycle: 5/5 focused tests passed after catalog-level refinement.
+- Complete schema/source/media test set: 20/20 passed.
+- Final generated-catalog correction: 22/22 focused tests passed.
+- Tests cover valid generated concepts, integer price boundaries `999`–`9999`, USD-only currency, local media path/alt/dimensions, imported HTTPS source ID/evidence/reviewed-media requirements, generated internal sources, all four uniqueness dimensions, generated fixture count/featured cap/source labels, and approved illustrative inventory values.
+
+## Install and dependency evidence
+
+```text
+npm install: added 3 packages; audited 585 packages; 0 vulnerabilities
+npm ls tsx --depth=0: tsx@4.23.1
+npm ls --all: exit 0
+npm audit --audit-level=low: 0 vulnerabilities
+```
+
+The package lock contains exact `tsx@4.23.1` and its platform-specific optional `esbuild` dependency tree. No peer/dependency-tree errors were reported.
+
+## Determinism and generated-data evidence
+
+Two consecutive final `npm run catalog:seed` executions produced identical bytes:
+
+```text
+SHA-256 run 1: 94711F102CD1B52E7984B81D664085FE93FCB20228B75B2D1B47B83CB443F7C6
+SHA-256 run 2: 94711F102CD1B52E7984B81D664085FE93FCB20228B75B2D1B47B83CB443F7C6
+Bytes run 1: 20082
+Bytes run 2: 20082
+Records: 10
+Featured: 8
+Variants with approved illustrative in-stock/50 demo inventory: 10/10
+Source: VAULTED generated fictional concept fixture
+Source URL: internal://vaulted/generated-concept-fixtures
+```
+
+The generator validates the records with `catalogSchema.parse` before writing them. Runtime source inspection found the generated JSON import only in `src/data/catalog.ts`.
+
+## QA evidence
+
+The full required project gate ran before the final inventory correction:
+
+```powershell
+npm run qa
+```
+
+Results:
+
+- ESLint: PASS
+- Next route type generation and TypeScript: PASS
+- Vitest: 6 files, 48 tests passed
+- Next production build: PASS; `/` prerendered as static content
+- Playwright: Desktop Chrome and Pixel 7, 2/2 passed
+- QA exit: 0
+- Port 3000 before and after the QA run: free
+
+After the final seed correction, the relevant gates were rerun:
+
+- Focused Vitest: 22/22 passed
+- ESLint: PASS
+- Next route type generation and TypeScript: PASS
+- Full Vitest: 6 files, 50 tests passed
+- Next production build: PASS; `/` prerendered as static content
+
+Additional checks: `git diff --check` passed, `npm ls --all` exited 0, `npm audit` found 0 vulnerabilities, and port 3000 had no listener after Playwright.
+
+## Plan nuances and concerns
+
+- The `in-stock` status and quantity `50` are the brief's approved illustrative demo values needed by later commerce work. They are not real inventory: every record's title, description, tags, warning, rights status, source name, and internal source URL identify it as a fictional VAULTED UI-development concept. Catalog Task C4 will add the prominent storefront concept notice.
+- Materials, dimensions, capacities, and prices are authored demo specifications supplied by the plan, not imported inventory facts. The protection feature explicitly says performance is unverified; no review, protection guarantee, or real-world availability claim was added.
+- The records reference planned local product image paths required by the schema, but C1 adds no image files, copied media, licensed media, or generated media. Media production remains C2.
+- C1 validates the concept catalog at runtime but does not add the later production-import gate. The implementation plan assigns rejection of generated concepts in production to the ingestion phase.
+- Playwright emitted the existing environment warning that `NO_COLOR` is ignored when `FORCE_COLOR` is set; both browser projects and the full QA command still exited successfully.
diff --git a/package-lock.json b/package-lock.json
index 07fc14c..4d1d42c 100644
--- a/package-lock.json
+++ b/package-lock.json
@@ -28,20 +28,21 @@
         "@types/node": "26.1.1",
         "@types/react": "19.2.17",
         "@types/react-dom": "19.2.3",
         "eslint": "9.39.5",
         "eslint-config-next": "16.2.10",
         "jsdom": "29.1.1",
         "postcss": "8.5.19",
         "prettier": "3.9.5",
         "prettier-plugin-tailwindcss": "0.8.0",
         "tailwindcss": "4.3.2",
+        "tsx": "4.23.1",
         "typescript": "6.0.3",
         "vitest": "4.1.10"
       },
       "engines": {
         "node": ">=24 <25",
         "npm": ">=11 <12"
       }
     },
     "node_modules/@adobe/css-tools": {
       "version": "4.5.0",
@@ -310,20 +311,462 @@
       "version": "1.2.1",
       "resolved": "https://registry.npmjs.org/@emnapi/wasi-threads/-/wasi-threads-1.2.1.tgz",
       "integrity": "sha512-uTII7OYF+/Mes/MrcIOYp5yOtSMLBWSIoLPpcgwipoiKbli6k322tcoFsxoIIxPDqW01SQGAgko4EzZi2BNv2w==",
       "dev": true,
       "license": "MIT",
       "optional": true,
       "dependencies": {
         "tslib": "^2.4.0"
       }
     },
+    "node_modules/@esbuild/aix-ppc64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/aix-ppc64/-/aix-ppc64-0.28.1.tgz",
+      "integrity": "sha512-Svl7tq8k/08+p6CXPpRjQ1fKX+1odH/BQbb48fV6fj3CWHhsoIOoY87w1oHXm0qEpkIK3ZfVgp0hed3XBXzXMQ==",
+      "cpu": [
+        "ppc64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "aix"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/android-arm": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/android-arm/-/android-arm-0.28.1.tgz",
+      "integrity": "sha512-0k2F129Xdio1TdJfzJ8sy1Q47vUD2NnwdhiAf7drUN1EBTfPf4hsFCtmMgu/6m8JSzsBrlmVjudMBQqOfG8usQ==",
+      "cpu": [
+        "arm"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "android"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/android-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/android-arm64/-/android-arm64-0.28.1.tgz",
+      "integrity": "sha512-34EGEbCIAgosYz6goLcopX6Mo7NyGv9tfwEM2/7Ce2VcVRk568iSvniGWcUXIy7wEDR1wzolcxcriFVrWYcwBg==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "android"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/android-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/android-x64/-/android-x64-0.28.1.tgz",
+      "integrity": "sha512-dbwY7ltSMDWsRatcRpCnES4F+im88OCUgGZjy52shC7GqHRE/cYlxNbB4Z4UpJswpcc4Qxd2oE/ufM0p61IKng==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "android"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/darwin-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/darwin-arm64/-/darwin-arm64-0.28.1.tgz",
+      "integrity": "sha512-TZbWkQY7kvTAXbXUT7uVACR5cMHsDiSz9z7ZKAX/RTq/WJEk3QyRr0wZpNhBDX+/0CtdqUIJlOiodQcta6tY3Q==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "darwin"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/darwin-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/darwin-x64/-/darwin-x64-0.28.1.tgz",
+      "integrity": "sha512-zfdzgK9ACBNZLI/CyHTOx81SyNbM6YXn7rxSgX97VjyiPl9W1i4Ka4fgKECEoFCKGpvBj5qArWIGgQjOwkgskQ==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "darwin"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/freebsd-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-arm64/-/freebsd-arm64-0.28.1.tgz",
+      "integrity": "sha512-wG2EA8ENdEI0qhkSZMjfqrdY+ziCYCPMmtZjjIwOmXFjmyzEHn+UUxk5of+SYsjtfs3VpnlC7QLzSI5hY/rOAw==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "freebsd"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/freebsd-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-x64/-/freebsd-x64-0.28.1.tgz",
+      "integrity": "sha512-i7dZ9vQgnvSCzi/rYCXNgtF/U+eKZNJBzu3eTQbRgHnM7tNSizLOkRFAl3qzVc/Op/u5YkHHa4pf/3DOYHthLQ==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "freebsd"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-arm": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm/-/linux-arm-0.28.1.tgz",
+      "integrity": "sha512-qVXBOHQS+d5Y722GwJzJUtOLlX7km3CraOaGormF1pDtPd2C/l1SHRPgjLunLGe51Sh5YYWKMFDyV4SxgMQYTQ==",
+      "cpu": [
+        "arm"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm64/-/linux-arm64-0.28.1.tgz",
+      "integrity": "sha512-yHs+0uc8+nvEAfAfxrWQKK5peSNzBc4PegcMO0EJ2hT71uA7vB8Ihg2e77R2P7SG5uYjPbHlLLmve4LLLRCf0g==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-ia32": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-ia32/-/linux-ia32-0.28.1.tgz",
+      "integrity": "sha512-d1z4ZuP0ajrfz/FhGT4vv278rX8KnPPJx8i5+AtK7TYbx9Le9F1hyzurZpkEyjkGa9dUGhQow4C1NmeGvqxN2w==",
+      "cpu": [
+        "ia32"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-loong64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-loong64/-/linux-loong64-0.28.1.tgz",
+      "integrity": "sha512-M5sRjUVZrkm1OAPR3dlOYzNmN+loZKGVi1VUQGrwuqLcbR6qeAz+famMhjASeH3YVKvZz+zT1jlh/keC3Rj/lg==",
+      "cpu": [
+        "loong64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-mips64el": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-mips64el/-/linux-mips64el-0.28.1.tgz",
+      "integrity": "sha512-mRObBZeHh2OxcBFPWE/FjylkRgZdYuiTR3vaTozquCGOH14iP9oN4x4Ge81CoIDYQrXmIxpFumJBu5MtZpnQJQ==",
+      "cpu": [
+        "mips64el"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-ppc64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-ppc64/-/linux-ppc64-0.28.1.tgz",
+      "integrity": "sha512-slScBsMAb3GFDcdrCgLwZtPYRoH2H/youv10QiZyRjmsP48fznoveWytSgCI/R0ZcUgpc0ZhIUEx6LHts8yrfQ==",
+      "cpu": [
+        "ppc64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-riscv64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-riscv64/-/linux-riscv64-0.28.1.tgz",
+      "integrity": "sha512-kw0owk1o0GFETUJyW0jc0G4Yzs0BHZn0JDZ8JRT088vjJYX777BAs1fDGxAC+q831qOs2DTC96mNsG2opdfyyQ==",
+      "cpu": [
+        "riscv64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-s390x": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-s390x/-/linux-s390x-0.28.1.tgz",
+      "integrity": "sha512-/lAIjX8aYFRByhh6L5rYtPEDRqa9de/4V/juOXcta5frjvzXO4/sqEtyytse0g3zZFuWu5cDN0MkLz2qRDD2Ag==",
+      "cpu": [
+        "s390x"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-x64/-/linux-x64-0.28.1.tgz",
+      "integrity": "sha512-u/anNYF2mmVOEDwLtnQ1wOr3EZ9sTNGLWrsYGYwHWzGA3Si84IOkHXlbWTD1NB+9/1lcnweYKO54uhxZydNzfA==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/netbsd-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-arm64/-/netbsd-arm64-0.28.1.tgz",
+      "integrity": "sha512-oks0DYbLwWMmaakTsCb+zL4E+aHRVLom9IJZOAthMQEPiQmydXHkziYEsGYRx0uNV/IjEKGAV941JzH02pflqw==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "netbsd"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/netbsd-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-x64/-/netbsd-x64-0.28.1.tgz",
+      "integrity": "sha512-aeL6lAnN89Hz43Mlh1G8ARasbuoYvSITDEx0tHh5b7jJnHcssqgjy9Yx430GDpmCa6OyrKoS0aNRjKundRizGg==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "netbsd"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/openbsd-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-arm64/-/openbsd-arm64-0.28.1.tgz",
+      "integrity": "sha512-MEFJe5C3R8pwXdZ5Y21oo6m7ePiS0d9pWucn99O/wvyJZChoIQKrQDxKrGeW8F5+T0okTHesAmDeiHDTIq0V/Q==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "openbsd"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/openbsd-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-x64/-/openbsd-x64-0.28.1.tgz",
+      "integrity": "sha512-i/ZLIOafE0Z8cI/XANJAixoJL/uRAoS2xOA3rb0xN+KK0K177cMAsQYkzHtBrtMXAKuAc7HGgcWiZ/sRC1Nxgw==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "openbsd"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/openharmony-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/openharmony-arm64/-/openharmony-arm64-0.28.1.tgz",
+      "integrity": "sha512-ge+Z7EXFNt2BO1oAMsVpiQ8EwndV9i1xXerAeTIK7AtPs3bKFXQM7nlRxDSIUIMeueR1CNXxqztLzdNeReKBJg==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "openharmony"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/sunos-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/sunos-x64/-/sunos-x64-0.28.1.tgz",
+      "integrity": "sha512-BEjgtECkL3vY+SaSQ6nzVfiALUeFxpawyp8Jmf5PtYhf1Ug40N1h/hxlhts+f1FvSvarEigdxS3BlSMI2PJLcQ==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "sunos"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/win32-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/win32-arm64/-/win32-arm64-0.28.1.tgz",
+      "integrity": "sha512-lCv9eK/H6ZJWbE7bh2nw54CZ9M2nupBxJcTsdk/QQnWkdSjKGuxmmH8/GWrlT1eMmZfn4dGcCjRte397WqfQXA==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "win32"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/win32-ia32": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/win32-ia32/-/win32-ia32-0.28.1.tgz",
+      "integrity": "sha512-zvb/mB2bSCoJOpoCBgYKKpX6YM6mJBlBUVUtVj41DlZJVEB6/0CKlRYxP5wWl1C1ILiCoAU5wZZ4q1P3qeS6Eg==",
+      "cpu": [
+        "ia32"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "win32"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/win32-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/win32-x64/-/win32-x64-0.28.1.tgz",
+      "integrity": "sha512-bm4Mowrv+GXMlpWX++EcXw/iLyd1o3+bJkC2DkWXYVvgZCqD/bSj9ctZeAMC3cIxgjRVR2Dufaiu4YPxr5gW1A==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "win32"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
     "node_modules/@eslint-community/eslint-utils": {
       "version": "4.9.1",
       "dev": true,
       "license": "MIT",
       "dependencies": {
         "eslint-visitor-keys": "^3.4.3"
       },
       "engines": {
         "node": "^12.22.0 || ^14.17.0 || >=16.0.0"
       },
@@ -3139,20 +3582,62 @@
     "node_modules/decimal.js": {
       "version": "10.6.0",
       "dev": true,
       "license": "MIT"
     },
     "node_modules/es-module-lexer": {
       "version": "2.3.1",
       "dev": true,
       "license": "MIT"
     },
+    "node_modules/esbuild": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/esbuild/-/esbuild-0.28.1.tgz",
+      "integrity": "sha512-HrJrvZv5ayxBzPfwphOoNzkzOIIlifzk0KJrGK2c8R4+LKpMtpYLQeUdjnwjWv/LZlkH2laZk+4w78pi99D4Vw==",
+      "dev": true,
+      "hasInstallScript": true,
+      "license": "MIT",
+      "bin": {
+        "esbuild": "bin/esbuild"
+      },
+      "engines": {
+        "node": ">=18"
+      },
+      "optionalDependencies": {
+        "@esbuild/aix-ppc64": "0.28.1",
+        "@esbuild/android-arm": "0.28.1",
+        "@esbuild/android-arm64": "0.28.1",
+        "@esbuild/android-x64": "0.28.1",
+        "@esbuild/darwin-arm64": "0.28.1",
+        "@esbuild/darwin-x64": "0.28.1",
+        "@esbuild/freebsd-arm64": "0.28.1",
+        "@esbuild/freebsd-x64": "0.28.1",
+        "@esbuild/linux-arm": "0.28.1",
+        "@esbuild/linux-arm64": "0.28.1",
+        "@esbuild/linux-ia32": "0.28.1",
+        "@esbuild/linux-loong64": "0.28.1",
+        "@esbuild/linux-mips64el": "0.28.1",
+        "@esbuild/linux-ppc64": "0.28.1",
+        "@esbuild/linux-riscv64": "0.28.1",
+        "@esbuild/linux-s390x": "0.28.1",
+        "@esbuild/linux-x64": "0.28.1",
+        "@esbuild/netbsd-arm64": "0.28.1",
+        "@esbuild/netbsd-x64": "0.28.1",
+        "@esbuild/openbsd-arm64": "0.28.1",
+        "@esbuild/openbsd-x64": "0.28.1",
+        "@esbuild/openharmony-arm64": "0.28.1",
+        "@esbuild/sunos-x64": "0.28.1",
+        "@esbuild/win32-arm64": "0.28.1",
+        "@esbuild/win32-ia32": "0.28.1",
+        "@esbuild/win32-x64": "0.28.1"
+      }
+    },
     "node_modules/escape-string-regexp": {
       "version": "4.0.0",
       "dev": true,
       "license": "MIT",
       "engines": {
         "node": ">=10"
       },
       "funding": {
         "url": "https://github.com/sponsors/sindresorhus"
       }
@@ -8589,21 +9074,20 @@
       "license": "Apache-2.0",
       "bin": {
         "playwright-core": "cli.js"
       },
       "engines": {
         "node": ">=18"
       }
     },
     "node_modules/postcss": {
       "version": "8.5.19",
-      "dev": true,
       "funding": [
         {
           "type": "opencollective",
           "url": "https://opencollective.com/postcss/"
         },
         {
           "type": "tidelift",
           "url": "https://tidelift.com/funding/github/npm/postcss"
         },
         {
@@ -8616,38 +9100,36 @@
         "nanoid": "^3.3.12",
         "picocolors": "^1.1.1",
         "source-map-js": "^1.2.1"
       },
       "engines": {
         "node": "^10 || ^12 || >=14"
       }
     },
     "node_modules/postcss/node_modules/nanoid": {
       "version": "3.3.16",
-      "dev": true,
       "funding": [
         {
           "type": "github",
           "url": "https://github.com/sponsors/ai"
         }
       ],
       "license": "MIT",
       "bin": {
         "nanoid": "bin/nanoid.cjs"
       },
       "engines": {
         "node": "^10 || ^12 || ^13.7 || ^14 || >=15.0.1"
       }
     },
     "node_modules/postcss/node_modules/source-map-js": {
       "version": "1.2.1",
-      "dev": true,
       "license": "BSD-3-Clause",
       "engines": {
         "node": ">=0.10.0"
       }
     },
     "node_modules/prelude-ls": {
       "version": "1.2.1",
       "resolved": "https://registry.npmjs.org/prelude-ls/-/prelude-ls-1.2.1.tgz",
       "integrity": "sha512-vkcDPrRZo1QZLbn5RLGPpg/WmIQ65qoWWhcGKf/b5eplkkarX0m9z8ppCat4mlOqUsWpyNuYgO3VRyrYHSzX5g==",
       "dev": true,
@@ -9073,20 +9555,54 @@
     },
     "node_modules/tough-cookie/node_modules/tldts-core": {
       "version": "7.4.8",
       "dev": true,
       "license": "MIT"
     },
     "node_modules/tslib": {
       "version": "2.8.1",
       "license": "0BSD"
     },
+    "node_modules/tsx": {
+      "version": "4.23.1",
+      "resolved": "https://registry.npmjs.org/tsx/-/tsx-4.23.1.tgz",
+      "integrity": "sha512-GQHnkIfxyx1wYCOS/wonik5MVRZU9hi1TEZmzGZSCJB1y9YgoZ8H6itNE/u4suE+yLmOzuE4E5S4TZ/ZX2wcWQ==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "esbuild": "~0.28.0"
+      },
+      "bin": {
+        "tsx": "dist/cli.mjs"
+      },
+      "engines": {
+        "node": ">=18.0.0"
+      },
+      "optionalDependencies": {
+        "fsevents": "~2.3.3"
+      }
+    },
+    "node_modules/tsx/node_modules/fsevents": {
+      "version": "2.3.3",
+      "resolved": "https://registry.npmjs.org/fsevents/-/fsevents-2.3.3.tgz",
+      "integrity": "sha512-5xoDfX+fL7faATnagmWPpbFtwh/R77WmMMqqHGS65C3vvB0YHrgF+B1YmZ3441tMj5n63k0212XNoJwzlhffQw==",
+      "dev": true,
+      "hasInstallScript": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "darwin"
+      ],
+      "engines": {
+        "node": "^8.16.0 || ^10.6.0 || >=11.0.0"
+      }
+    },
     "node_modules/type-check": {
       "version": "0.4.0",
       "resolved": "https://registry.npmjs.org/type-check/-/type-check-0.4.0.tgz",
       "integrity": "sha512-XleUoc9uwGXqjWwXaUTZAmzMcFZ5858QA2vvx1Ur5xIcixXIP+8LnFDgRplU30us6teqdlskFfu+ae4K79Ooew==",
       "dev": true,
       "license": "MIT",
       "dependencies": {
         "prelude-ls": "^1.2.1"
       },
       "engines": {
diff --git a/package.json b/package.json
index b544253..58c1569 100644
--- a/package.json
+++ b/package.json
@@ -1,18 +1,19 @@
 {
   "name": "vaulted-storefront",
   "version": "0.1.0",
   "private": true,
   "engines": { "node": ">=24 <25", "npm": ">=11 <12" },
   "scripts": {
     "dev": "next dev",
     "build": "next build",
+    "catalog:seed": "tsx scripts/seed-catalog.ts",
     "lint": "eslint .",
     "pretypecheck": "next typegen",
     "typecheck": "tsc --noEmit",
     "test": "vitest run",
     "test:watch": "vitest",
     "test:e2e": "playwright test",
     "qa": "npm run lint && npm run typecheck && npm run test && npm run build && npm run test:e2e"
   },
   "dependencies": {
     "@fontsource/instrument-serif": "5.2.8",
@@ -35,17 +36,18 @@
     "@types/node": "26.1.1",
     "@types/react": "19.2.17",
     "@types/react-dom": "19.2.3",
     "eslint": "9.39.5",
     "eslint-config-next": "16.2.10",
     "jsdom": "29.1.1",
     "postcss": "8.5.19",
     "prettier": "3.9.5",
     "prettier-plugin-tailwindcss": "0.8.0",
     "tailwindcss": "4.3.2",
+    "tsx": "4.23.1",
     "typescript": "6.0.3",
     "vitest": "4.1.10"
   },
   "overrides": {
     "postcss": "8.5.19"
   }
 }
diff --git a/scripts/seed-catalog.ts b/scripts/seed-catalog.ts
new file mode 100644
index 0000000..c5d6c9f
--- /dev/null
+++ b/scripts/seed-catalog.ts
@@ -0,0 +1,151 @@
+import { mkdirSync, writeFileSync } from "node:fs";
+
+import {
+  catalogSchema,
+  type ProductCategory,
+} from "../src/catalog/product-schema";
+
+const rows: Array<[string, string, ProductCategory, number, string, string]> = [
+  [
+    "clearshield-standard-sleeves",
+    "ClearShield Standard Sleeves",
+    "card-protection",
+    999,
+    "Polypropylene",
+    "100 sleeves",
+  ],
+  [
+    "rigidvault-top-loaders",
+    "RigidVault Top Loaders",
+    "card-protection",
+    1499,
+    "Rigid PVC",
+    "25 holders",
+  ],
+  [
+    "maglock-35-holder",
+    "MagLock 35pt Holder",
+    "card-protection",
+    1999,
+    "UV-resistant acrylic",
+    "1 holder",
+  ],
+  [
+    "slab-archive-40",
+    "Slab Archive 40",
+    "graded-storage",
+    6999,
+    "EVA and polyester",
+    "40 graded cards",
+  ],
+  [
+    "slab-display-duo",
+    "Slab Display Duo",
+    "graded-storage",
+    2499,
+    "Powder-coated aluminum",
+    "2 graded cards",
+  ],
+  [
+    "zipfolio-360",
+    "ZipFolio 360",
+    "binder-systems",
+    3999,
+    "Acid-free polypropylene",
+    "360 cards",
+  ],
+  [
+    "folio-nine-pocket",
+    "Folio 9-Pocket Binder",
+    "binder-systems",
+    2999,
+    "Polypropylene and polyester",
+    "180 cards",
+  ],
+  [
+    "comic-guard-kit",
+    "Comic Guard Kit",
+    "comic-protection",
+    1899,
+    "BOPP and buffered board",
+    "25 comics",
+  ],
+  [
+    "comic-shell-one",
+    "ComicShell One",
+    "comic-protection",
+    3499,
+    "PETG",
+    "1 comic",
+  ],
+  [
+    "numis-stamp-archive",
+    "Numis & Stamp Archive",
+    "coin-stamp-storage",
+    7999,
+    "Archival board and PET",
+    "120 pieces",
+  ],
+];
+
+const products = rows.map(
+  ([handle, title, category, amount, material, capacity], index) => ({
+    id: `product-${String(index + 1).padStart(2, "0")}`,
+    handle,
+    title: `${title} — Fictional Concept`,
+    description: `${title} is a fictional VAULTED UI-development concept with authored demo specifications and pricing; it is not approved inventory or offered for sale.`,
+    category,
+    tags: [category, "vaulted-generated-concept", "ui-development-fixture"],
+    featured: index < 8,
+    options: [{ name: "Pack", values: ["Standard"] }],
+    variants: [
+      {
+        id: `variant-${String(index + 1).padStart(2, "0")}`,
+        sku: `VLT-${String(index + 1).padStart(3, "0")}-STD`,
+        title: "Standard",
+        options: { Pack: "Standard" },
+        price: { amount, currency: "USD" as const },
+        compareAtPrice: null,
+        inventoryStatus: "in-stock" as const,
+        availableQuantity: 50,
+      },
+    ],
+    materials: [material],
+    dimensions: {
+      widthMm: 100 + index,
+      heightMm: 150 + index,
+      depthMm: 2 + index,
+    },
+    capacity,
+    compatibility: [`Fictional ${category.replaceAll("-", " ")} concept`],
+    protectionFeatures: [
+      "Authored concept specification; performance has not been verified",
+    ],
+    careInstructions: ["Wipe with a clean dry microfiber cloth."],
+    warnings: [
+      "Fictional UI-development concept only; not approved inventory or offered for sale.",
+    ],
+    media: [
+      {
+        src: `/images/products/${handle}.webp`,
+        width: 1600,
+        height: 1600,
+        alt: `Fictional VAULTED concept rendering of ${title} on a neutral studio background`,
+      },
+    ],
+    sourceMetadata: {
+      source: "VAULTED generated fictional concept fixture" as const,
+      sourceUrl: "internal://vaulted/generated-concept-fixtures" as const,
+    },
+    rightsStatus: "owned-generated" as const,
+    lastVerifiedAt: "2026-07-14",
+  }),
+);
+
+const catalog = catalogSchema.parse(products);
+
+mkdirSync("src/data", { recursive: true });
+writeFileSync(
+  "src/data/catalog.generated.json",
+  `${JSON.stringify(catalog, null, 2)}\n`,
+);
diff --git a/src/catalog/product-schema.ts b/src/catalog/product-schema.ts
new file mode 100644
index 0000000..71fd846
--- /dev/null
+++ b/src/catalog/product-schema.ts
@@ -0,0 +1,168 @@
+import { z } from "zod";
+
+export const categorySchema = z.enum([
+  "card-protection",
+  "graded-storage",
+  "binder-systems",
+  "comic-protection",
+  "coin-stamp-storage",
+]);
+
+const moneySchema = z.object({
+  amount: z.number().int().min(999).max(9999),
+  currency: z.literal("USD"),
+});
+
+const mediaSchema = z.object({
+  src: z.string().regex(/^\/(?:images\/products|media\/products\/imported)\//),
+  width: z.number().int().positive(),
+  height: z.number().int().positive(),
+  alt: z.string().min(12),
+});
+
+export const variantSchema = z.object({
+  id: z.string().min(3),
+  sku: z.string().min(2).regex(/^\S+$/),
+  title: z.string().min(1),
+  options: z.record(z.string(), z.string()),
+  price: moneySchema,
+  compareAtPrice: moneySchema.nullable(),
+  inventoryStatus: z.enum(["in-stock", "low-stock", "out-of-stock"]),
+  availableQuantity: z.number().int().nonnegative(),
+});
+
+export const productSchema = z
+  .object({
+    id: z.string().min(3),
+    handle: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
+    title: z.string().min(3),
+    description: z.string().min(30),
+    category: categorySchema,
+    tags: z.array(z.string()).min(1),
+    featured: z.boolean(),
+    options: z.array(
+      z.object({ name: z.string(), values: z.array(z.string()).min(1) }),
+    ),
+    variants: z.array(variantSchema).min(1),
+    materials: z.array(z.string()).min(1),
+    dimensions: z.object({
+      widthMm: z.number().positive(),
+      heightMm: z.number().positive(),
+      depthMm: z.number().positive(),
+    }),
+    capacity: z.string().min(1),
+    compatibility: z.array(z.string()).min(1),
+    protectionFeatures: z.array(z.string()).min(1),
+    careInstructions: z.array(z.string()).min(1),
+    warnings: z.array(z.string()),
+    media: z.array(mediaSchema).min(1),
+    sourceMetadata: z.object({
+      source: z.string().min(2),
+      sourceProductId: z.string().min(1).optional(),
+      sourceUrl: z.union([z.url(), z.string().startsWith("internal://")]),
+      authorizationEvidence: z.string().min(8).optional(),
+    }),
+    rightsStatus: z.enum([
+      "owned-generated",
+      "owned-import",
+      "licensed-import",
+    ]),
+    lastVerifiedAt: z.iso.date(),
+  })
+  .superRefine((product, context) => {
+    const imported =
+      product.rightsStatus === "owned-import" ||
+      product.rightsStatus === "licensed-import";
+
+    if (
+      imported &&
+      (!product.sourceMetadata.sourceProductId ||
+        !product.sourceMetadata.authorizationEvidence ||
+        !product.sourceMetadata.sourceUrl.startsWith("https://"))
+    ) {
+      context.addIssue({
+        code: "custom",
+        path: ["sourceMetadata"],
+        message:
+          "Imported products require an HTTPS source, source product ID, and authorization evidence",
+      });
+    }
+
+    if (
+      imported &&
+      product.media.some(
+        (item) => !item.src.startsWith("/media/products/imported/"),
+      )
+    ) {
+      context.addIssue({
+        code: "custom",
+        path: ["media"],
+        message: "Imported products require reviewed local imported media",
+      });
+    }
+
+    if (
+      !imported &&
+      !product.sourceMetadata.sourceUrl.startsWith("internal://")
+    ) {
+      context.addIssue({
+        code: "custom",
+        path: ["sourceMetadata", "sourceUrl"],
+        message: "Generated concepts require an internal source record",
+      });
+    }
+  });
+
+export const catalogSchema = z
+  .array(productSchema)
+  .min(10)
+  .superRefine((products, context) => {
+    const productIds = new Set<string>();
+    const handles = new Set<string>();
+    const variantIds = new Set<string>();
+    const skus = new Set<string>();
+
+    products.forEach((product, productIndex) => {
+      if (productIds.has(product.id)) {
+        context.addIssue({
+          code: "custom",
+          path: [productIndex, "id"],
+          message: `Duplicate product id: ${product.id}`,
+        });
+      }
+      productIds.add(product.id);
+
+      if (handles.has(product.handle)) {
+        context.addIssue({
+          code: "custom",
+          path: [productIndex, "handle"],
+          message: `Duplicate product handle: ${product.handle}`,
+        });
+      }
+      handles.add(product.handle);
+
+      product.variants.forEach((variant, variantIndex) => {
+        if (variantIds.has(variant.id)) {
+          context.addIssue({
+            code: "custom",
+            path: [productIndex, "variants", variantIndex, "id"],
+            message: `Duplicate variant id: ${variant.id}`,
+          });
+        }
+        variantIds.add(variant.id);
+
+        if (skus.has(variant.sku)) {
+          context.addIssue({
+            code: "custom",
+            path: [productIndex, "variants", variantIndex, "sku"],
+            message: `Duplicate variant SKU: ${variant.sku}`,
+          });
+        }
+        skus.add(variant.sku);
+      });
+    });
+  });
+
+export type ProductCategory = z.infer<typeof categorySchema>;
+export type ProductVariant = z.infer<typeof variantSchema>;
+export type Product = z.infer<typeof productSchema>;
diff --git a/src/data/catalog.generated.json b/src/data/catalog.generated.json
new file mode 100644
index 0000000..bcd6dfc
--- /dev/null
+++ b/src/data/catalog.generated.json
@@ -0,0 +1,732 @@
+[
+  {
+    "id": "product-01",
+    "handle": "clearshield-standard-sleeves",
+    "title": "ClearShield Standard Sleeves — Fictional Concept",
+    "description": "ClearShield Standard Sleeves is a fictional VAULTED UI-development concept with authored demo specifications and pricing; it is not approved inventory or offered for sale.",
+    "category": "card-protection",
+    "tags": [
+      "card-protection",
+      "vaulted-generated-concept",
+      "ui-development-fixture"
+    ],
+    "featured": true,
+    "options": [
+      {
+        "name": "Pack",
+        "values": [
+          "Standard"
+        ]
+      }
+    ],
+    "variants": [
+      {
+        "id": "variant-01",
+        "sku": "VLT-001-STD",
+        "title": "Standard",
+        "options": {
+          "Pack": "Standard"
+        },
+        "price": {
+          "amount": 999,
+          "currency": "USD"
+        },
+        "compareAtPrice": null,
+        "inventoryStatus": "in-stock",
+        "availableQuantity": 50
+      }
+    ],
+    "materials": [
+      "Polypropylene"
+    ],
+    "dimensions": {
+      "widthMm": 100,
+      "heightMm": 150,
+      "depthMm": 2
+    },
+    "capacity": "100 sleeves",
+    "compatibility": [
+      "Fictional card protection concept"
+    ],
+    "protectionFeatures": [
+      "Authored concept specification; performance has not been verified"
+    ],
+    "careInstructions": [
+      "Wipe with a clean dry microfiber cloth."
+    ],
+    "warnings": [
+      "Fictional UI-development concept only; not approved inventory or offered for sale."
+    ],
+    "media": [
+      {
+        "src": "/images/products/clearshield-standard-sleeves.webp",
+        "width": 1600,
+        "height": 1600,
+        "alt": "Fictional VAULTED concept rendering of ClearShield Standard Sleeves on a neutral studio background"
+      }
+    ],
+    "sourceMetadata": {
+      "source": "VAULTED generated fictional concept fixture",
+      "sourceUrl": "internal://vaulted/generated-concept-fixtures"
+    },
+    "rightsStatus": "owned-generated",
+    "lastVerifiedAt": "2026-07-14"
+  },
+  {
+    "id": "product-02",
+    "handle": "rigidvault-top-loaders",
+    "title": "RigidVault Top Loaders — Fictional Concept",
+    "description": "RigidVault Top Loaders is a fictional VAULTED UI-development concept with authored demo specifications and pricing; it is not approved inventory or offered for sale.",
+    "category": "card-protection",
+    "tags": [
+      "card-protection",
+      "vaulted-generated-concept",
+      "ui-development-fixture"
+    ],
+    "featured": true,
+    "options": [
+      {
+        "name": "Pack",
+        "values": [
+          "Standard"
+        ]
+      }
+    ],
+    "variants": [
+      {
+        "id": "variant-02",
+        "sku": "VLT-002-STD",
+        "title": "Standard",
+        "options": {
+          "Pack": "Standard"
+        },
+        "price": {
+          "amount": 1499,
+          "currency": "USD"
+        },
+        "compareAtPrice": null,
+        "inventoryStatus": "in-stock",
+        "availableQuantity": 50
+      }
+    ],
+    "materials": [
+      "Rigid PVC"
+    ],
+    "dimensions": {
+      "widthMm": 101,
+      "heightMm": 151,
+      "depthMm": 3
+    },
+    "capacity": "25 holders",
+    "compatibility": [
+      "Fictional card protection concept"
+    ],
+    "protectionFeatures": [
+      "Authored concept specification; performance has not been verified"
+    ],
+    "careInstructions": [
+      "Wipe with a clean dry microfiber cloth."
+    ],
+    "warnings": [
+      "Fictional UI-development concept only; not approved inventory or offered for sale."
+    ],
+    "media": [
+      {
+        "src": "/images/products/rigidvault-top-loaders.webp",
+        "width": 1600,
+        "height": 1600,
+        "alt": "Fictional VAULTED concept rendering of RigidVault Top Loaders on a neutral studio background"
+      }
+    ],
+    "sourceMetadata": {
+      "source": "VAULTED generated fictional concept fixture",
+      "sourceUrl": "internal://vaulted/generated-concept-fixtures"
+    },
+    "rightsStatus": "owned-generated",
+    "lastVerifiedAt": "2026-07-14"
+  },
+  {
+    "id": "product-03",
+    "handle": "maglock-35-holder",
+    "title": "MagLock 35pt Holder — Fictional Concept",
+    "description": "MagLock 35pt Holder is a fictional VAULTED UI-development concept with authored demo specifications and pricing; it is not approved inventory or offered for sale.",
+    "category": "card-protection",
+    "tags": [
+      "card-protection",
+      "vaulted-generated-concept",
+      "ui-development-fixture"
+    ],
+    "featured": true,
+    "options": [
+      {
+        "name": "Pack",
+        "values": [
+          "Standard"
+        ]
+      }
+    ],
+    "variants": [
+      {
+        "id": "variant-03",
+        "sku": "VLT-003-STD",
+        "title": "Standard",
+        "options": {
+          "Pack": "Standard"
+        },
+        "price": {
+          "amount": 1999,
+          "currency": "USD"
+        },
+        "compareAtPrice": null,
+        "inventoryStatus": "in-stock",
+        "availableQuantity": 50
+      }
+    ],
+    "materials": [
+      "UV-resistant acrylic"
+    ],
+    "dimensions": {
+      "widthMm": 102,
+      "heightMm": 152,
+      "depthMm": 4
+    },
+    "capacity": "1 holder",
+    "compatibility": [
+      "Fictional card protection concept"
+    ],
+    "protectionFeatures": [
+      "Authored concept specification; performance has not been verified"
+    ],
+    "careInstructions": [
+      "Wipe with a clean dry microfiber cloth."
+    ],
+    "warnings": [
+      "Fictional UI-development concept only; not approved inventory or offered for sale."
+    ],
+    "media": [
+      {
+        "src": "/images/products/maglock-35-holder.webp",
+        "width": 1600,
+        "height": 1600,
+        "alt": "Fictional VAULTED concept rendering of MagLock 35pt Holder on a neutral studio background"
+      }
+    ],
+    "sourceMetadata": {
+      "source": "VAULTED generated fictional concept fixture",
+      "sourceUrl": "internal://vaulted/generated-concept-fixtures"
+    },
+    "rightsStatus": "owned-generated",
+    "lastVerifiedAt": "2026-07-14"
+  },
+  {
+    "id": "product-04",
+    "handle": "slab-archive-40",
+    "title": "Slab Archive 40 — Fictional Concept",
+    "description": "Slab Archive 40 is a fictional VAULTED UI-development concept with authored demo specifications and pricing; it is not approved inventory or offered for sale.",
+    "category": "graded-storage",
+    "tags": [
+      "graded-storage",
+      "vaulted-generated-concept",
+      "ui-development-fixture"
+    ],
+    "featured": true,
+    "options": [
+      {
+        "name": "Pack",
+        "values": [
+          "Standard"
+        ]
+      }
+    ],
+    "variants": [
+      {
+        "id": "variant-04",
+        "sku": "VLT-004-STD",
+        "title": "Standard",
+        "options": {
+          "Pack": "Standard"
+        },
+        "price": {
+          "amount": 6999,
+          "currency": "USD"
+        },
+        "compareAtPrice": null,
+        "inventoryStatus": "in-stock",
+        "availableQuantity": 50
+      }
+    ],
+    "materials": [
+      "EVA and polyester"
+    ],
+    "dimensions": {
+      "widthMm": 103,
+      "heightMm": 153,
+      "depthMm": 5
+    },
+    "capacity": "40 graded cards",
+    "compatibility": [
+      "Fictional graded storage concept"
+    ],
+    "protectionFeatures": [
+      "Authored concept specification; performance has not been verified"
+    ],
+    "careInstructions": [
+      "Wipe with a clean dry microfiber cloth."
+    ],
+    "warnings": [
+      "Fictional UI-development concept only; not approved inventory or offered for sale."
+    ],
+    "media": [
+      {
+        "src": "/images/products/slab-archive-40.webp",
+        "width": 1600,
+        "height": 1600,
+        "alt": "Fictional VAULTED concept rendering of Slab Archive 40 on a neutral studio background"
+      }
+    ],
+    "sourceMetadata": {
+      "source": "VAULTED generated fictional concept fixture",
+      "sourceUrl": "internal://vaulted/generated-concept-fixtures"
+    },
+    "rightsStatus": "owned-generated",
+    "lastVerifiedAt": "2026-07-14"
+  },
+  {
+    "id": "product-05",
+    "handle": "slab-display-duo",
+    "title": "Slab Display Duo — Fictional Concept",
+    "description": "Slab Display Duo is a fictional VAULTED UI-development concept with authored demo specifications and pricing; it is not approved inventory or offered for sale.",
+    "category": "graded-storage",
+    "tags": [
+      "graded-storage",
+      "vaulted-generated-concept",
+      "ui-development-fixture"
+    ],
+    "featured": true,
+    "options": [
+      {
+        "name": "Pack",
+        "values": [
+          "Standard"
+        ]
+      }
+    ],
+    "variants": [
+      {
+        "id": "variant-05",
+        "sku": "VLT-005-STD",
+        "title": "Standard",
+        "options": {
+          "Pack": "Standard"
+        },
+        "price": {
+          "amount": 2499,
+          "currency": "USD"
+        },
+        "compareAtPrice": null,
+        "inventoryStatus": "in-stock",
+        "availableQuantity": 50
+      }
+    ],
+    "materials": [
+      "Powder-coated aluminum"
+    ],
+    "dimensions": {
+      "widthMm": 104,
+      "heightMm": 154,
+      "depthMm": 6
+    },
+    "capacity": "2 graded cards",
+    "compatibility": [
+      "Fictional graded storage concept"
+    ],
+    "protectionFeatures": [
+      "Authored concept specification; performance has not been verified"
+    ],
+    "careInstructions": [
+      "Wipe with a clean dry microfiber cloth."
+    ],
+    "warnings": [
+      "Fictional UI-development concept only; not approved inventory or offered for sale."
+    ],
+    "media": [
+      {
+        "src": "/images/products/slab-display-duo.webp",
+        "width": 1600,
+        "height": 1600,
+        "alt": "Fictional VAULTED concept rendering of Slab Display Duo on a neutral studio background"
+      }
+    ],
+    "sourceMetadata": {
+      "source": "VAULTED generated fictional concept fixture",
+      "sourceUrl": "internal://vaulted/generated-concept-fixtures"
+    },
+    "rightsStatus": "owned-generated",
+    "lastVerifiedAt": "2026-07-14"
+  },
+  {
+    "id": "product-06",
+    "handle": "zipfolio-360",
+    "title": "ZipFolio 360 — Fictional Concept",
+    "description": "ZipFolio 360 is a fictional VAULTED UI-development concept with authored demo specifications and pricing; it is not approved inventory or offered for sale.",
+    "category": "binder-systems",
+    "tags": [
+      "binder-systems",
+      "vaulted-generated-concept",
+      "ui-development-fixture"
+    ],
+    "featured": true,
+    "options": [
+      {
+        "name": "Pack",
+        "values": [
+          "Standard"
+        ]
+      }
+    ],
+    "variants": [
+      {
+        "id": "variant-06",
+        "sku": "VLT-006-STD",
+        "title": "Standard",
+        "options": {
+          "Pack": "Standard"
+        },
+        "price": {
+          "amount": 3999,
+          "currency": "USD"
+        },
+        "compareAtPrice": null,
+        "inventoryStatus": "in-stock",
+        "availableQuantity": 50
+      }
+    ],
+    "materials": [
+      "Acid-free polypropylene"
+    ],
+    "dimensions": {
+      "widthMm": 105,
+      "heightMm": 155,
+      "depthMm": 7
+    },
+    "capacity": "360 cards",
+    "compatibility": [
+      "Fictional binder systems concept"
+    ],
+    "protectionFeatures": [
+      "Authored concept specification; performance has not been verified"
+    ],
+    "careInstructions": [
+      "Wipe with a clean dry microfiber cloth."
+    ],
+    "warnings": [
+      "Fictional UI-development concept only; not approved inventory or offered for sale."
+    ],
+    "media": [
+      {
+        "src": "/images/products/zipfolio-360.webp",
+        "width": 1600,
+        "height": 1600,
+        "alt": "Fictional VAULTED concept rendering of ZipFolio 360 on a neutral studio background"
+      }
+    ],
+    "sourceMetadata": {
+      "source": "VAULTED generated fictional concept fixture",
+      "sourceUrl": "internal://vaulted/generated-concept-fixtures"
+    },
+    "rightsStatus": "owned-generated",
+    "lastVerifiedAt": "2026-07-14"
+  },
+  {
+    "id": "product-07",
+    "handle": "folio-nine-pocket",
+    "title": "Folio 9-Pocket Binder — Fictional Concept",
+    "description": "Folio 9-Pocket Binder is a fictional VAULTED UI-development concept with authored demo specifications and pricing; it is not approved inventory or offered for sale.",
+    "category": "binder-systems",
+    "tags": [
+      "binder-systems",
+      "vaulted-generated-concept",
+      "ui-development-fixture"
+    ],
+    "featured": true,
+    "options": [
+      {
+        "name": "Pack",
+        "values": [
+          "Standard"
+        ]
+      }
+    ],
+    "variants": [
+      {
+        "id": "variant-07",
+        "sku": "VLT-007-STD",
+        "title": "Standard",
+        "options": {
+          "Pack": "Standard"
+        },
+        "price": {
+          "amount": 2999,
+          "currency": "USD"
+        },
+        "compareAtPrice": null,
+        "inventoryStatus": "in-stock",
+        "availableQuantity": 50
+      }
+    ],
+    "materials": [
+      "Polypropylene and polyester"
+    ],
+    "dimensions": {
+      "widthMm": 106,
+      "heightMm": 156,
+      "depthMm": 8
+    },
+    "capacity": "180 cards",
+    "compatibility": [
+      "Fictional binder systems concept"
+    ],
+    "protectionFeatures": [
+      "Authored concept specification; performance has not been verified"
+    ],
+    "careInstructions": [
+      "Wipe with a clean dry microfiber cloth."
+    ],
+    "warnings": [
+      "Fictional UI-development concept only; not approved inventory or offered for sale."
+    ],
+    "media": [
+      {
+        "src": "/images/products/folio-nine-pocket.webp",
+        "width": 1600,
+        "height": 1600,
+        "alt": "Fictional VAULTED concept rendering of Folio 9-Pocket Binder on a neutral studio background"
+      }
+    ],
+    "sourceMetadata": {
+      "source": "VAULTED generated fictional concept fixture",
+      "sourceUrl": "internal://vaulted/generated-concept-fixtures"
+    },
+    "rightsStatus": "owned-generated",
+    "lastVerifiedAt": "2026-07-14"
+  },
+  {
+    "id": "product-08",
+    "handle": "comic-guard-kit",
+    "title": "Comic Guard Kit — Fictional Concept",
+    "description": "Comic Guard Kit is a fictional VAULTED UI-development concept with authored demo specifications and pricing; it is not approved inventory or offered for sale.",
+    "category": "comic-protection",
+    "tags": [
+      "comic-protection",
+      "vaulted-generated-concept",
+      "ui-development-fixture"
+    ],
+    "featured": true,
+    "options": [
+      {
+        "name": "Pack",
+        "values": [
+          "Standard"
+        ]
+      }
+    ],
+    "variants": [
+      {
+        "id": "variant-08",
+        "sku": "VLT-008-STD",
+        "title": "Standard",
+        "options": {
+          "Pack": "Standard"
+        },
+        "price": {
+          "amount": 1899,
+          "currency": "USD"
+        },
+        "compareAtPrice": null,
+        "inventoryStatus": "in-stock",
+        "availableQuantity": 50
+      }
+    ],
+    "materials": [
+      "BOPP and buffered board"
+    ],
+    "dimensions": {
+      "widthMm": 107,
+      "heightMm": 157,
+      "depthMm": 9
+    },
+    "capacity": "25 comics",
+    "compatibility": [
+      "Fictional comic protection concept"
+    ],
+    "protectionFeatures": [
+      "Authored concept specification; performance has not been verified"
+    ],
+    "careInstructions": [
+      "Wipe with a clean dry microfiber cloth."
+    ],
+    "warnings": [
+      "Fictional UI-development concept only; not approved inventory or offered for sale."
+    ],
+    "media": [
+      {
+        "src": "/images/products/comic-guard-kit.webp",
+        "width": 1600,
+        "height": 1600,
+        "alt": "Fictional VAULTED concept rendering of Comic Guard Kit on a neutral studio background"
+      }
+    ],
+    "sourceMetadata": {
+      "source": "VAULTED generated fictional concept fixture",
+      "sourceUrl": "internal://vaulted/generated-concept-fixtures"
+    },
+    "rightsStatus": "owned-generated",
+    "lastVerifiedAt": "2026-07-14"
+  },
+  {
+    "id": "product-09",
+    "handle": "comic-shell-one",
+    "title": "ComicShell One — Fictional Concept",
+    "description": "ComicShell One is a fictional VAULTED UI-development concept with authored demo specifications and pricing; it is not approved inventory or offered for sale.",
+    "category": "comic-protection",
+    "tags": [
+      "comic-protection",
+      "vaulted-generated-concept",
+      "ui-development-fixture"
+    ],
+    "featured": false,
+    "options": [
+      {
+        "name": "Pack",
+        "values": [
+          "Standard"
+        ]
+      }
+    ],
+    "variants": [
+      {
+        "id": "variant-09",
+        "sku": "VLT-009-STD",
+        "title": "Standard",
+        "options": {
+          "Pack": "Standard"
+        },
+        "price": {
+          "amount": 3499,
+          "currency": "USD"
+        },
+        "compareAtPrice": null,
+        "inventoryStatus": "in-stock",
+        "availableQuantity": 50
+      }
+    ],
+    "materials": [
+      "PETG"
+    ],
+    "dimensions": {
+      "widthMm": 108,
+      "heightMm": 158,
+      "depthMm": 10
+    },
+    "capacity": "1 comic",
+    "compatibility": [
+      "Fictional comic protection concept"
+    ],
+    "protectionFeatures": [
+      "Authored concept specification; performance has not been verified"
+    ],
+    "careInstructions": [
+      "Wipe with a clean dry microfiber cloth."
+    ],
+    "warnings": [
+      "Fictional UI-development concept only; not approved inventory or offered for sale."
+    ],
+    "media": [
+      {
+        "src": "/images/products/comic-shell-one.webp",
+        "width": 1600,
+        "height": 1600,
+        "alt": "Fictional VAULTED concept rendering of ComicShell One on a neutral studio background"
+      }
+    ],
+    "sourceMetadata": {
+      "source": "VAULTED generated fictional concept fixture",
+      "sourceUrl": "internal://vaulted/generated-concept-fixtures"
+    },
+    "rightsStatus": "owned-generated",
+    "lastVerifiedAt": "2026-07-14"
+  },
+  {
+    "id": "product-10",
+    "handle": "numis-stamp-archive",
+    "title": "Numis & Stamp Archive — Fictional Concept",
+    "description": "Numis & Stamp Archive is a fictional VAULTED UI-development concept with authored demo specifications and pricing; it is not approved inventory or offered for sale.",
+    "category": "coin-stamp-storage",
+    "tags": [
+      "coin-stamp-storage",
+      "vaulted-generated-concept",
+      "ui-development-fixture"
+    ],
+    "featured": false,
+    "options": [
+      {
+        "name": "Pack",
+        "values": [
+          "Standard"
+        ]
+      }
+    ],
+    "variants": [
+      {
+        "id": "variant-10",
+        "sku": "VLT-010-STD",
+        "title": "Standard",
+        "options": {
+          "Pack": "Standard"
+        },
+        "price": {
+          "amount": 7999,
+          "currency": "USD"
+        },
+        "compareAtPrice": null,
+        "inventoryStatus": "in-stock",
+        "availableQuantity": 50
+      }
+    ],
+    "materials": [
+      "Archival board and PET"
+    ],
+    "dimensions": {
+      "widthMm": 109,
+      "heightMm": 159,
+      "depthMm": 11
+    },
+    "capacity": "120 pieces",
+    "compatibility": [
+      "Fictional coin stamp storage concept"
+    ],
+    "protectionFeatures": [
+      "Authored concept specification; performance has not been verified"
+    ],
+    "careInstructions": [
+      "Wipe with a clean dry microfiber cloth."
+    ],
+    "warnings": [
+      "Fictional UI-development concept only; not approved inventory or offered for sale."
+    ],
+    "media": [
+      {
+        "src": "/images/products/numis-stamp-archive.webp",
+        "width": 1600,
+        "height": 1600,
+        "alt": "Fictional VAULTED concept rendering of Numis & Stamp Archive on a neutral studio background"
+      }
+    ],
+    "sourceMetadata": {
+      "source": "VAULTED generated fictional concept fixture",
+      "sourceUrl": "internal://vaulted/generated-concept-fixtures"
+    },
+    "rightsStatus": "owned-generated",
+    "lastVerifiedAt": "2026-07-14"
+  }
+]
diff --git a/src/data/catalog.ts b/src/data/catalog.ts
new file mode 100644
index 0000000..57c62aa
--- /dev/null
+++ b/src/data/catalog.ts
@@ -0,0 +1,5 @@
+import { catalogSchema } from "@/src/catalog/product-schema";
+
+import rawCatalog from "./catalog.generated.json";
+
+export const catalog = catalogSchema.parse(rawCatalog);
diff --git a/tests/unit/product-schema.test.ts b/tests/unit/product-schema.test.ts
new file mode 100644
index 0000000..7c46d02
--- /dev/null
+++ b/tests/unit/product-schema.test.ts
@@ -0,0 +1,230 @@
+import {
+  catalogSchema,
+  productSchema,
+  type Product,
+} from "@/src/catalog/product-schema";
+import { catalog } from "@/src/data/catalog";
+
+function makeProduct(index: number): Product {
+  const suffix = String(index).padStart(2, "0");
+
+  return {
+    id: `product-${suffix}`,
+    handle: `concept-product-${suffix}`,
+    title: `Concept Product ${suffix}`,
+    description:
+      "A fictional VAULTED concept fixture with authored demonstration specifications.",
+    category: "card-protection",
+    tags: ["concept", "ui-fixture"],
+    featured: false,
+    options: [{ name: "Pack", values: ["Standard"] }],
+    variants: [
+      {
+        id: `variant-${suffix}`,
+        sku: `VLT-${suffix}`,
+        title: "Standard",
+        options: { Pack: "Standard" },
+        price: { amount: 999, currency: "USD" },
+        compareAtPrice: null,
+        inventoryStatus: "out-of-stock",
+        availableQuantity: 0,
+      },
+    ],
+    materials: ["Concept material specification"],
+    dimensions: { widthMm: 1, heightMm: 1, depthMm: 1 },
+    capacity: "Concept capacity specification",
+    compatibility: ["Concept compatibility specification"],
+    protectionFeatures: ["Concept protection specification"],
+    careInstructions: ["Concept care instruction"],
+    warnings: [],
+    media: [
+      {
+        src: `/images/products/concept-product-${suffix}.webp`,
+        width: 1600,
+        height: 1600,
+        alt: `VAULTED concept product ${suffix} studio rendering`,
+      },
+    ],
+    sourceMetadata: {
+      source: "VAULTED generated concept fixture",
+      sourceUrl: "internal://vaulted/generated-concept-fixtures",
+    },
+    rightsStatus: "owned-generated",
+    lastVerifiedAt: "2026-07-14",
+  };
+}
+
+function makeCatalog(): Product[] {
+  return Array.from({ length: 10 }, (_, index) => makeProduct(index + 1));
+}
+
+function makeImportedProduct(): Product {
+  const product = makeProduct(1);
+
+  return {
+    ...product,
+    media: [
+      {
+        ...product.media[0],
+        src: "/media/products/imported/reviewed-product.webp",
+      },
+    ],
+    sourceMetadata: {
+      source: "Authorized supplier catalog",
+      sourceProductId: "supplier-product-001",
+      sourceUrl: "https://supplier.example/products/001",
+      authorizationEvidence: "Reviewed supplier media authorization record",
+    },
+    rightsStatus: "licensed-import",
+  };
+}
+
+describe("productSchema", () => {
+  it("accepts a complete VAULTED generated concept", () => {
+    expect(productSchema.safeParse(makeProduct(1)).success).toBe(true);
+  });
+
+  it.each([998, 10_000, 999.5])(
+    "rejects a non-catalog price amount of %s cents",
+    (amount) => {
+      const product = makeProduct(1);
+      product.variants[0].price.amount = amount;
+
+      expect(productSchema.safeParse(product).success).toBe(false);
+    },
+  );
+
+  it("rejects a non-USD price", () => {
+    const product = makeProduct(1);
+    const input = {
+      ...product,
+      variants: [
+        {
+          ...product.variants[0],
+          price: { amount: 999, currency: "EUR" },
+        },
+      ],
+    };
+
+    expect(productSchema.safeParse(input).success).toBe(false);
+  });
+
+  it.each([
+    ["src", "https://images.example/product.webp"],
+    ["alt", "too short"],
+    ["width", 0],
+    ["height", -1],
+  ])("rejects invalid media %s", (field, value) => {
+    const product = makeProduct(1);
+    product.media[0] = { ...product.media[0], [field]: value };
+
+    expect(productSchema.safeParse(product).success).toBe(false);
+  });
+
+  it("accepts imported records with HTTPS evidence and reviewed imported media", () => {
+    expect(productSchema.safeParse(makeImportedProduct()).success).toBe(true);
+  });
+
+  it("rejects imported records without a source product ID", () => {
+    const product = makeImportedProduct();
+    delete product.sourceMetadata.sourceProductId;
+
+    expect(productSchema.safeParse(product).success).toBe(false);
+  });
+
+  it("rejects imported records without authorization evidence", () => {
+    const product = makeImportedProduct();
+    delete product.sourceMetadata.authorizationEvidence;
+
+    expect(productSchema.safeParse(product).success).toBe(false);
+  });
+
+  it("rejects imported records without an HTTPS source", () => {
+    const product = makeImportedProduct();
+    product.sourceMetadata.sourceUrl = "http://supplier.example/products/001";
+
+    expect(productSchema.safeParse(product).success).toBe(false);
+  });
+
+  it("rejects imported records without reviewed imported media", () => {
+    const product = makeImportedProduct();
+    product.media[0].src = "/images/products/unreviewed-product.webp";
+
+    expect(productSchema.safeParse(product).success).toBe(false);
+  });
+
+  it("rejects a generated concept with a non-internal source", () => {
+    const product = makeProduct(1);
+    product.sourceMetadata.sourceUrl = "https://vaulted.example/concepts/001";
+
+    expect(productSchema.safeParse(product).success).toBe(false);
+  });
+});
+
+describe("catalogSchema", () => {
+  it("rejects a product with no rights status", () => {
+    const result = catalogSchema.safeParse([{ id: "bad" }]);
+
+    expect(result.success).toBe(false);
+  });
+
+  it("rejects duplicate product ids", () => {
+    const catalog = makeCatalog();
+    catalog[1].id = catalog[0].id;
+
+    expect(catalogSchema.safeParse(catalog).success).toBe(false);
+  });
+
+  it("rejects duplicate product handles", () => {
+    const catalog = makeCatalog();
+    catalog[1].handle = catalog[0].handle;
+
+    expect(catalogSchema.safeParse(catalog).success).toBe(false);
+  });
+
+  it("rejects duplicate variant ids across products", () => {
+    const catalog = makeCatalog();
+    catalog[1].variants[0].id = catalog[0].variants[0].id;
+
+    expect(catalogSchema.safeParse(catalog).success).toBe(false);
+  });
+
+  it("rejects duplicate variant SKUs across products", () => {
+    const catalog = makeCatalog();
+    catalog[1].variants[0].sku = catalog[0].variants[0].sku;
+
+    expect(catalogSchema.safeParse(catalog).success).toBe(false);
+  });
+});
+
+describe("generated catalog", () => {
+  it("emits ten clearly identified VAULTED fictional concepts with no more than eight featured", () => {
+    expect(catalog).toHaveLength(10);
+    expect(catalog.filter((product) => product.featured)).toHaveLength(8);
+    expect(
+      catalog.every(
+        (product) =>
+          product.rightsStatus === "owned-generated" &&
+          product.sourceMetadata.source ===
+            "VAULTED generated fictional concept fixture" &&
+          product.sourceMetadata.sourceUrl ===
+            "internal://vaulted/generated-concept-fixtures" &&
+          product.description.includes(
+            "fictional VAULTED UI-development concept",
+          ),
+      ),
+    ).toBe(true);
+  });
+
+  it("uses the approved illustrative demo inventory values for every concept variant", () => {
+    expect(
+      catalog.every((product) =>
+        product.variants.every(
+          (variant) =>
+            variant.inventoryStatus === "in-stock" &&
+            variant.availableQuantity === 50,
+        ),
+      ),
+    ).toBe(true);
+  });
+});
`
