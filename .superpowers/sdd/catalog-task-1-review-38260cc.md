# Catalog Task 1 Review Package (Re-review)

Base: 0b8e85c3acd3ccc125ec668b72bfb3a2e82688ab
Head: 38260cc2050336b65bab8a7be3522f483c28e3ff

## Commits
`	ext
38260cc chore: keep catalog review report local
ed9b7e8 fix: harden catalog schema validation
ab3dff0 feat: define validated vaulted catalog
`

## Diff stat
`	ext
 package-lock.json                 | 522 ++++++++++++++++++++++++++-
 package.json                      |   2 +
 scripts/seed-catalog.ts           | 151 ++++++++
 src/catalog/product-schema.ts     | 220 ++++++++++++
 src/data/catalog.generated.json   | 732 ++++++++++++++++++++++++++++++++++++++
 src/data/catalog.ts               |   5 +
 tests/unit/product-schema.test.ts | 458 ++++++++++++++++++++++++
 7 files changed, 2087 insertions(+), 3 deletions(-)
`

## Diff
`diff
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
index 0000000..8faf272
--- /dev/null
+++ b/src/catalog/product-schema.ts
@@ -0,0 +1,220 @@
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
+const unavailableValues = new Set([
+  "unknown",
+  "n/a",
+  "not available",
+  "tbd",
+  "to be determined",
+  "unspecified",
+  "pending",
+]);
+
+function knownValueString(minimumLength = 1) {
+  return z
+    .string()
+    .trim()
+    .min(minimumLength)
+    .refine((value) => !unavailableValues.has(value.toLowerCase()), {
+      message: "A verified value is required",
+    });
+}
+
+export const knownValueStringSchema = knownValueString();
+
+const variantFields = {
+  id: z.string().min(3),
+  sku: z.string().min(2).regex(/^\S+$/),
+  title: z.string().min(1),
+  options: z.record(knownValueStringSchema, knownValueStringSchema),
+  price: moneySchema,
+  compareAtPrice: moneySchema.nullable(),
+};
+
+export const variantSchema = z.discriminatedUnion("inventoryStatus", [
+  z.object({
+    ...variantFields,
+    inventoryStatus: z.literal("in-stock"),
+    availableQuantity: z.number().int().positive(),
+  }),
+  z.object({
+    ...variantFields,
+    inventoryStatus: z.literal("low-stock"),
+    availableQuantity: z.number().int().positive(),
+  }),
+  z.object({
+    ...variantFields,
+    inventoryStatus: z.literal("out-of-stock"),
+    availableQuantity: z.literal(0),
+  }),
+]);
+
+const safeImageFilename =
+  "[a-z0-9]+(?:[._-][a-z0-9]+)*\\.(?:avif|jpe?g|png|webp)";
+
+const mediaFields = {
+  width: z.number().int().min(1600),
+  height: z.number().int().min(1600),
+  alt: knownValueString(12),
+};
+
+const generatedMediaSchema = z.object({
+  src: z.string().regex(new RegExp(`^/images/products/${safeImageFilename}$`)),
+  ...mediaFields,
+});
+
+const importedMediaSchema = z.object({
+  src: z
+    .string()
+    .regex(new RegExp(`^/media/products/imported/${safeImageFilename}$`)),
+  ...mediaFields,
+});
+
+const internalSourceUrlSchema = z.string().regex(
+  /^internal:\/\/[a-z0-9]+(?:[.-][a-z0-9]+)*(?:\/[a-z0-9]+(?:[._-][a-z0-9]+)*)*$/,
+  "Generated concepts require a canonical internal source record",
+);
+
+const httpsSourceUrlSchema = z
+  .url()
+  .refine((value) => value.startsWith("https://"), {
+    message: "Imported products require an HTTPS source URL",
+  });
+
+const generatedSourceMetadataSchema = z.object({
+  source: knownValueString(2),
+  sourceProductId: knownValueString().optional(),
+  sourceUrl: internalSourceUrlSchema,
+  authorizationEvidence: knownValueString(8).optional(),
+});
+
+const importedSourceMetadataSchema = z.object({
+  source: knownValueString(2),
+  sourceProductId: knownValueString(),
+  sourceUrl: httpsSourceUrlSchema,
+  authorizationEvidence: knownValueString(8),
+});
+
+const productFields = {
+  id: z.string().min(3),
+  handle: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
+  title: z.string().min(3),
+  description: z.string().min(30),
+  category: categorySchema,
+  tags: z.array(z.string()).min(1),
+  featured: z.boolean(),
+  options: z.array(
+    z.object({
+      name: knownValueStringSchema,
+      values: z.array(knownValueStringSchema).min(1),
+    }),
+  ),
+  variants: z.array(variantSchema).min(1),
+  materials: z.array(knownValueStringSchema).min(1),
+  dimensions: z.object({
+    widthMm: z.number().positive(),
+    heightMm: z.number().positive(),
+    depthMm: z.number().positive(),
+  }),
+  capacity: knownValueStringSchema,
+  compatibility: z.array(knownValueStringSchema).min(1),
+  protectionFeatures: z.array(knownValueStringSchema).min(1),
+  careInstructions: z.array(knownValueStringSchema).min(1),
+  warnings: z.array(z.string()),
+};
+
+const lastVerifiedAtSchema = z.iso.date().refine(
+  (value) => value <= new Date().toISOString().slice(0, 10),
+  "Verification date cannot be in the future",
+);
+
+export const productSchema = z.discriminatedUnion("rightsStatus", [
+  z.object({
+    ...productFields,
+    media: z.array(generatedMediaSchema).min(1),
+    sourceMetadata: generatedSourceMetadataSchema,
+    rightsStatus: z.literal("owned-generated"),
+    lastVerifiedAt: lastVerifiedAtSchema,
+  }),
+  z.object({
+    ...productFields,
+    media: z.array(importedMediaSchema).min(1),
+    sourceMetadata: importedSourceMetadataSchema,
+    rightsStatus: z.literal("owned-import"),
+    lastVerifiedAt: lastVerifiedAtSchema,
+  }),
+  z.object({
+    ...productFields,
+    media: z.array(importedMediaSchema).min(1),
+    sourceMetadata: importedSourceMetadataSchema,
+    rightsStatus: z.literal("licensed-import"),
+    lastVerifiedAt: lastVerifiedAtSchema,
+  }),
+]);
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
index 0000000..9d7fb16
--- /dev/null
+++ b/tests/unit/product-schema.test.ts
@@ -0,0 +1,458 @@
+import {
+  catalogSchema,
+  productSchema,
+  type Product,
+} from "@/src/catalog/product-schema";
+import { catalog } from "@/src/data/catalog";
+import rawCatalog from "@/src/data/catalog.generated.json";
+
+const invalidKnownValues = [
+  "                ",
+  "unknown",
+  "n/a",
+  "not available",
+  "tbd",
+  "to be determined",
+  "unspecified",
+  "pending",
+];
+
+const criticalKnownValueSetters: Array<
+  [string, (product: Product, value: string) => void]
+> = [
+  ["material", (product, value) => (product.materials[0] = value)],
+  ["capacity", (product, value) => (product.capacity = value)],
+  ["compatibility", (product, value) => (product.compatibility[0] = value)],
+  [
+    "protection feature",
+    (product, value) => (product.protectionFeatures[0] = value),
+  ],
+  [
+    "care instruction",
+    (product, value) => (product.careInstructions[0] = value),
+  ],
+  ["option name", (product, value) => (product.options[0].name = value)],
+  [
+    "option value",
+    (product, value) => (product.options[0].values[0] = value),
+  ],
+  [
+    "variant option name",
+    (product, value) => (product.variants[0].options = { [value]: "Standard" }),
+  ],
+  [
+    "variant option value",
+    (product, value) => (product.variants[0].options = { Pack: value }),
+  ],
+  ["media alt", (product, value) => (product.media[0].alt = value)],
+];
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
+  it.each([
+    ["width", 1599],
+    ["height", 1599],
+  ])("rejects product media with %s below 1600 pixels", (field, value) => {
+    const product = makeProduct(1);
+    product.media[0] = { ...product.media[0], [field]: value };
+
+    expect(productSchema.safeParse(product).success).toBe(false);
+  });
+
+  it.each([
+    "/images/products/",
+    "/images/products/../secret.webp",
+    "/images/products/%2e%2e%2fsecret.webp",
+    "/images/products/nested/product.webp",
+    "/images/products\\mixed.webp",
+    "/media/products/imported/wrong-directory.webp",
+  ])("rejects non-canonical generated media path %s", (src) => {
+    const product = makeProduct(1);
+    product.media[0].src = src;
+
+    expect(productSchema.safeParse(product).success).toBe(false);
+  });
+
+  it.each([
+    "/media/products/imported/",
+    "/media/products/imported/../secret.webp",
+    "/media/products/imported/%2e%2e%2fsecret.webp",
+    "/media/products/imported/nested/product.webp",
+    "/media/products/imported\\mixed.webp",
+    "/images/products/wrong-directory.webp",
+  ])("rejects non-canonical imported media path %s", (src) => {
+    const product = makeImportedProduct();
+    product.media[0].src = src;
+
+    expect(productSchema.safeParse(product).success).toBe(false);
+  });
+
+  it.each(invalidKnownValues)(
+    "rejects blank or sentinel critical values %j",
+    (value) => {
+      for (const [field, setValue] of criticalKnownValueSetters) {
+        const product = makeProduct(1);
+        setValue(product, value);
+
+        expect(productSchema.safeParse(product).success, field).toBe(false);
+      }
+    },
+  );
+
+  it("trims meaningful critical known values", () => {
+    const product = makeProduct(1);
+    product.materials[0] = "  Polypropylene  ";
+    product.capacity = "  100 sleeves  ";
+    product.options[0].name = "  Pack  ";
+    product.options[0].values[0] = "  Standard  ";
+    product.variants[0].options = { "  Pack  ": "  Standard  " };
+    product.media[0].alt = "  VAULTED product on a neutral background  ";
+
+    const result = productSchema.parse(product);
+
+    expect(result.materials[0]).toBe("Polypropylene");
+    expect(result.capacity).toBe("100 sleeves");
+    expect(result.options[0]).toEqual({ name: "Pack", values: ["Standard"] });
+    expect(result.variants[0].options).toEqual({ Pack: "Standard" });
+    expect(result.media[0].alt).toBe(
+      "VAULTED product on a neutral background",
+    );
+  });
+
+  it("accepts imported records with HTTPS evidence and reviewed imported media", () => {
+    expect(productSchema.safeParse(makeImportedProduct()).success).toBe(true);
+  });
+
+  it("accepts owned imports with HTTPS evidence and reviewed imported media", () => {
+    const product = makeImportedProduct();
+    product.rightsStatus = "owned-import";
+
+    expect(productSchema.safeParse(product).success).toBe(true);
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
+  it.each(invalidKnownValues)(
+    "rejects blank or sentinel import provenance values %j",
+    (value) => {
+      const provenanceSetters: Array<
+        [string, (product: Product, nextValue: string) => void]
+      > = [
+        [
+          "source",
+          (product, nextValue) =>
+            (product.sourceMetadata.source = nextValue),
+        ],
+        [
+          "sourceProductId",
+          (product, nextValue) =>
+            (product.sourceMetadata.sourceProductId = nextValue),
+        ],
+        [
+          "authorizationEvidence",
+          (product, nextValue) =>
+            (product.sourceMetadata.authorizationEvidence = nextValue),
+        ],
+      ];
+
+      for (const [field, setValue] of provenanceSetters) {
+        const product = makeImportedProduct();
+        setValue(product, value);
+
+        expect(productSchema.safeParse(product).success, field).toBe(false);
+      }
+    },
+  );
+
+  it("trims meaningful import provenance values", () => {
+    const product = makeImportedProduct();
+    product.sourceMetadata.source = "  Authorized supplier catalog  ";
+    product.sourceMetadata.sourceProductId = "  supplier-product-001  ";
+    product.sourceMetadata.authorizationEvidence =
+      "  Reviewed supplier media authorization record  ";
+
+    const result = productSchema.parse(product);
+
+    expect(result.sourceMetadata.source).toBe("Authorized supplier catalog");
+    expect(result.sourceMetadata.sourceProductId).toBe("supplier-product-001");
+    expect(result.sourceMetadata.authorizationEvidence).toBe(
+      "Reviewed supplier media authorization record",
+    );
+  });
+
+  it("rejects a generated concept with a non-internal source", () => {
+    const product = makeProduct(1);
+    product.sourceMetadata.sourceUrl = "https://vaulted.example/concepts/001";
+
+    expect(productSchema.safeParse(product).success).toBe(false);
+  });
+
+  it.each([
+    "internal://",
+    "internal://vaulted/../secret",
+    "internal://vaulted/%2e%2e/secret",
+    "internal://vaulted//generated-concept-fixtures",
+    "internal://vaulted/generated-concept-fixtures?draft=true",
+    " internal://vaulted/generated-concept-fixtures",
+  ])("rejects a non-canonical generated source %s", (sourceUrl) => {
+    const product = makeProduct(1);
+    product.sourceMetadata.sourceUrl = sourceUrl;
+
+    expect(productSchema.safeParse(product).success).toBe(false);
+  });
+
+  it.each([
+    ["out-of-stock", 1],
+    ["in-stock", 0],
+    ["low-stock", 0],
+  ] as const)(
+    "rejects inconsistent %s inventory with quantity %i",
+    (inventoryStatus, availableQuantity) => {
+      const product = makeProduct(1);
+      product.variants[0].inventoryStatus = inventoryStatus;
+      product.variants[0].availableQuantity = availableQuantity;
+
+      expect(productSchema.safeParse(product).success).toBe(false);
+    },
+  );
+
+  it("rejects a verification date after the current UTC date deterministically", () => {
+    vi.useFakeTimers();
+    vi.setSystemTime(new Date("2026-07-15T23:59:59.000Z"));
+
+    try {
+      const product = makeProduct(1);
+      product.lastVerifiedAt = "2026-07-16";
+
+      expect(productSchema.safeParse(product).success).toBe(false);
+    } finally {
+      vi.useRealTimers();
+    }
+  });
+
+  it("accepts a verification date equal to the current UTC date", () => {
+    vi.useFakeTimers();
+    vi.setSystemTime(new Date("2026-07-15T00:00:00.000Z"));
+
+    try {
+      const product = makeProduct(1);
+      product.lastVerifiedAt = "2026-07-15";
+
+      expect(productSchema.safeParse(product).success).toBe(true);
+    } finally {
+      vi.useRealTimers();
+    }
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
+  it("parses the generated JSON through the canonical runtime boundary", () => {
+    expect(catalogSchema.parse(rawCatalog)).toEqual(catalog);
+  });
+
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
