# Real Catalog Task 1 Review Package

Base: 5980d86
Head: e0f546867a4cdf4c44c84dd8b697c8f2024be068

## Commits
`	ext
e0f5468 feat: define real catalog research boundary
bad0b51 Revert "feat: add owned vaulted catalog media"
`

## Diff stat
`	ext
 data/catalog/source-registry.json                  | 104 +++++
 docs/assets/product-media-manifest.md              |  59 ---
 package-lock.json                                  | 492 +++++++++++++++++++++
 package.json                                       |   2 +
 public/images/categories/binder-systems.webp       | Bin 168090 -> 0 bytes
 public/images/categories/card-protection.webp      | Bin 115538 -> 0 bytes
 public/images/categories/coin-stamp-storage.webp   | Bin 240508 -> 0 bytes
 public/images/categories/comic-protection.webp     | Bin 51964 -> 0 bytes
 public/images/categories/graded-storage.webp       | Bin 267340 -> 0 bytes
 public/images/fallbacks/product-neutral.webp       | Bin 66106 -> 0 bytes
 .../products/clearshield-standard-sleeves.webp     | Bin 119064 -> 0 bytes
 public/images/products/comic-guard-kit.webp        | Bin 62464 -> 0 bytes
 public/images/products/comic-shell-one.webp        | Bin 54394 -> 0 bytes
 public/images/products/folio-nine-pocket.webp      | Bin 168702 -> 0 bytes
 public/images/products/maglock-35-holder.webp      | Bin 79402 -> 0 bytes
 public/images/products/numis-stamp-archive.webp    | Bin 189634 -> 0 bytes
 public/images/products/rigidvault-top-loaders.webp | Bin 73006 -> 0 bytes
 public/images/products/slab-archive-40.webp        | Bin 213476 -> 0 bytes
 public/images/products/slab-display-duo.webp       | Bin 90466 -> 0 bytes
 public/images/products/zipfolio-360.webp           | Bin 197038 -> 0 bytes
 src/catalog/research-schema.ts                     | 232 ++++++++++
 tests/unit/catalog-research-schema.test.ts         | 305 +++++++++++++
 22 files changed, 1135 insertions(+), 59 deletions(-)
`

## Diff
`diff
diff --git a/data/catalog/source-registry.json b/data/catalog/source-registry.json
new file mode 100644
index 0000000..32791e8
--- /dev/null
+++ b/data/catalog/source-registry.json
@@ -0,0 +1,104 @@
+[
+  {
+    "id": "bcw",
+    "origin": "https://www.bcwsupplies.com",
+    "kind": "manufacturer",
+    "trustTier": "primary",
+    "robotsUrl": "https://www.bcwsupplies.com/robots.txt",
+    "sitemapUrls": ["https://www.bcwsupplies.com/sitemap.xml"],
+    "productPathPatterns": [
+      "^/[^/?]*(?:card-sleeves?|topload(?:ers?|-holder)|magnetic-card-holder|graded-(?:card|comic-book)-(?:box|shoe-box)|slab-(?:box|case|stand))[^/?]*$",
+      "^/(?:current|modern|silver|golden|treasury)-comic-book-(?:bags?|backing-boards?|topload-holder|showcase-holder)[^/?]*$",
+      "^/[^/?]*(?:coin|stamp)[^/?]*(?:album|pages?|capsules?|holders?|storage)[^/?]*$"
+    ],
+    "crawlDelayMs": 30000,
+    "mediaRights": { "status": "pending" },
+    "enabled": true
+  },
+  {
+    "id": "ultra-pro",
+    "origin": "https://ultrapro.com",
+    "kind": "brand",
+    "trustTier": "primary",
+    "robotsUrl": "https://ultrapro.com/robots.txt",
+    "sitemapUrls": ["https://ultrapro.com/sitemap.xml"],
+    "productPathPatterns": [
+      "^/products/[^/?]*(?:soft-trading-card-sleeves?|penny-sleeves?|toploaders?|one-touch-magnetic-holder|card-holder|graded-card-(?:box|case|stand)|slab-(?:box|case|stand))[^/?]*$",
+      "^/products/(?!(?:[^/?]*(?:licensed|pokemon|magic|art)))[^/?]*(?:9-pocket|12-pocket|toploader-pocket)[^/?]*binder[^/?]*$",
+      "^/products/[^/?]*comic[^/?]*(?:bags?|boards?|holders?|storage)[^/?]*$"
+    ],
+    "crawlDelayMs": 10000,
+    "mediaRights": { "status": "pending" },
+    "enabled": true
+  },
+  {
+    "id": "lighthouse",
+    "origin": "https://www.lighthouse.us",
+    "kind": "brand",
+    "trustTier": "primary",
+    "robotsUrl": "https://www.lighthouse.us/robots.txt",
+    "sitemapUrls": ["https://www.lighthouse.us/sitemap.xml"],
+    "productPathPatterns": [
+      "^/[^/?]*(?:coin-capsules?|coin-holders?|coin-albums?|numis-coin-sheets?|stamp-albums?|stamp-stockbooks?|stamp-pages?|stamp-sheets?|stamp-mounts?)[^/?]*\\.html$"
+    ],
+    "crawlDelayMs": 2000,
+    "mediaRights": { "status": "pending" },
+    "enabled": true
+  },
+  {
+    "id": "vault-x",
+    "origin": "https://us.vaultx.com",
+    "kind": "brand",
+    "trustTier": "primary",
+    "robotsUrl": "https://us.vaultx.com/robots.txt",
+    "sitemapUrls": ["https://us.vaultx.com/sitemap.xml"],
+    "productPathPatterns": [
+      "^/products/(?!(?:[^/?]*(?:-sv[0-9]|-swsh[0-9]|deck-box|booster)))[^/?]*(?:card-sleeves?|toploaders?|magnetic-card-holders?|slab-sleeves?|graded-card-(?:box|case|stand)|pocket[^/?]*binder|ring-binder)[^/?]*$"
+    ],
+    "crawlDelayMs": 2000,
+    "mediaRights": { "status": "pending" },
+    "enabled": true
+  },
+  {
+    "id": "gamegenic",
+    "origin": "https://www.gamegenic.com",
+    "kind": "brand",
+    "trustTier": "primary",
+    "robotsUrl": "https://www.gamegenic.com/robots.txt",
+    "sitemapUrls": ["https://www.gamegenic.com/sitemap_index.xml"],
+    "productPathPatterns": [
+      "^/product/(?!(?:[^/?]*(?:art-sleeves?|dice|deck-box|playmat|booster)))[^/?]*(?:9-pocket|12-pocket|ring-binder|toploading-exoshields?|card-holder)[^/?]*/$"
+    ],
+    "crawlDelayMs": 2000,
+    "mediaRights": { "status": "pending" },
+    "enabled": true
+  },
+  {
+    "id": "cardboard-gold",
+    "origin": "https://www.cardboardgold.com",
+    "kind": "manufacturer",
+    "trustTier": "primary",
+    "robotsUrl": "https://www.cardboardgold.com/robots.txt",
+    "sitemapUrls": ["https://www.cardboardgold.com/sitemap.xml"],
+    "productPathPatterns": [
+      "^/(?:card-saver-[1-4](?:-sleeves)?|soft-card-sleeves|3x4-top-load-sleeve-100ct|topload(?:er|-load)-3x4-[^/?]+)\\.html$"
+    ],
+    "crawlDelayMs": 2000,
+    "mediaRights": { "status": "pending" },
+    "enabled": true
+  },
+  {
+    "id": "topps-supplies",
+    "origin": "https://www.topps.com",
+    "kind": "authorized-distributor",
+    "trustTier": "secondary",
+    "robotsUrl": "https://www.topps.com/robots.txt",
+    "sitemapUrls": ["https://www.topps.com/sitemap.xml"],
+    "productPathPatterns": [
+      "^/products/[^/?]*(?:soft-sleeves?|penny-sleeves?|top-loaders?|top-loader-combo|magnetic-holder|collectors-binder|collectors-box)[^/?]*$"
+    ],
+    "crawlDelayMs": 2000,
+    "mediaRights": { "status": "pending" },
+    "enabled": false
+  }
+]
diff --git a/docs/assets/product-media-manifest.md b/docs/assets/product-media-manifest.md
deleted file mode 100644
index 5d849f2..0000000
--- a/docs/assets/product-media-manifest.md
+++ /dev/null
@@ -1,59 +0,0 @@
-# VAULTED Product Media Manifest
-
-## Ownership and source
-
-- Source: OpenAI built-in image generation
-- Created for: VAULTED storefront
-- Rights status in catalog: `owned-generated`
-- Asset class: original fictional product, category, and fallback mockups
-- Third-party assets: none; no stock photography, licensed card art, brand media, or scraped imagery was used
-- Generated: 2026-07-15
-- Final format: locally normalized WebP using FFmpeg
-
-## Prompt family
-
-Every source used the `product-mockup` prompt family with a subject-specific description and the same production direction:
-
-- Premium photorealistic ecommerce product photography on a clean warm-white seamless studio.
-- Centered three-quarter or elevated three-quarter composition with the complete subject visible, generous padding, and a crisp silhouette.
-- Controlled softbox lighting with restrained shadows and material-accurate highlights.
-- Consistent Obsidian Archive styling: graphite or obsidian structural materials with restrained ultraviolet and icy-cyan edge accents only where natural.
-- Empty protection, storage, or display gear only. No collectible art, cards, athletes, people, comic art, coins, stamps, grading-company marks, brands, packaging, text, pseudo-text, logos, or watermarks.
-
-Category prompts arranged the empty products for their canonical category. The fallback prompt requested only an empty neutral display plinth.
-
-## Exact file inventory
-
-| File | Role | Dimensions |
-| --- | --- | --- |
-| `public/images/products/clearshield-standard-sleeves.webp` | Product | 1600 x 1600 |
-| `public/images/products/rigidvault-top-loaders.webp` | Product | 1600 x 1600 |
-| `public/images/products/maglock-35-holder.webp` | Product | 1600 x 1600 |
-| `public/images/products/slab-archive-40.webp` | Product | 1600 x 1600 |
-| `public/images/products/slab-display-duo.webp` | Product | 1600 x 1600 |
-| `public/images/products/zipfolio-360.webp` | Product | 1600 x 1600 |
-| `public/images/products/folio-nine-pocket.webp` | Product | 1600 x 1600 |
-| `public/images/products/comic-guard-kit.webp` | Product | 1600 x 1600 |
-| `public/images/products/comic-shell-one.webp` | Product | 1600 x 1600 |
-| `public/images/products/numis-stamp-archive.webp` | Product | 1600 x 1600 |
-| `public/images/categories/card-protection.webp` | Category | 1800 x 1200 |
-| `public/images/categories/graded-storage.webp` | Category | 1800 x 1200 |
-| `public/images/categories/binder-systems.webp` | Category | 1800 x 1200 |
-| `public/images/categories/comic-protection.webp` | Category | 1800 x 1200 |
-| `public/images/categories/coin-stamp-storage.webp` | Category | 1800 x 1200 |
-| `public/images/fallbacks/product-neutral.webp` | Neutral fallback | 1600 x 1600 |
-
-## Inspection and validation
-
-Every final WebP was opened individually at original detail with the local image viewer after normalization. FFprobe also decoded every file and confirmed its codec and exact dimensions.
-
-- [x] No watermark, logo, trademark, grading-company mark, brand, text, or pseudo-text.
-- [x] No collectible content, licensed card art, athletes, people, comic art, coins, or stamps.
-- [x] Correct product or category subject, with empty gear only.
-- [x] Complete subject framing with generous padding and no cropped product.
-- [x] No severe distortion; silhouettes and functional structures remain legible.
-- [x] Consistent warm-white studio, controlled softbox lighting, and Obsidian Archive material direction.
-- [x] Ten product files and the neutral fallback decode at exactly 1600 x 1600.
-- [x] Five category files decode at exactly 1800 x 1200.
-
-Inspection result: all 16 final files passed. The first Slab Archive source was rejected because dark holder centers could be mistaken for inserts; it was regenerated with visibly empty case compartments and fully transparent empty holders, then re-normalized and re-inspected successfully.
diff --git a/package-lock.json b/package-lock.json
index 4d1d42c..ed6697b 100644
--- a/package-lock.json
+++ b/package-lock.json
@@ -21,22 +21,24 @@
       "devDependencies": {
         "@axe-core/playwright": "4.12.1",
         "@playwright/test": "1.61.1",
         "@tailwindcss/postcss": "4.3.2",
         "@testing-library/jest-dom": "6.9.1",
         "@testing-library/react": "16.3.2",
         "@testing-library/user-event": "14.6.1",
         "@types/node": "26.1.1",
         "@types/react": "19.2.17",
         "@types/react-dom": "19.2.3",
+        "cheerio": "1.2.0",
         "eslint": "9.39.5",
         "eslint-config-next": "16.2.10",
+        "fast-xml-parser": "5.10.0",
         "jsdom": "29.1.1",
         "postcss": "8.5.19",
         "prettier": "3.9.5",
         "prettier-plugin-tailwindcss": "0.8.0",
         "tailwindcss": "4.3.2",
         "tsx": "4.23.1",
         "typescript": "6.0.3",
         "vitest": "4.1.10"
       },
       "engines": {
@@ -1832,20 +1834,33 @@
       ],
       "license": "MIT",
       "optional": true,
       "os": [
         "win32"
       ],
       "engines": {
         "node": ">= 10"
       }
     },
+    "node_modules/@nodable/entities": {
+      "version": "2.2.0",
+      "resolved": "https://registry.npmjs.org/@nodable/entities/-/entities-2.2.0.tgz",
+      "integrity": "sha512-9uGyhaQavEUMC8AIddIjau4NsnsXhou+j5sBAGojCM1oxmQpVKTWR/9JxABD6UAv12vpIms55fPZKFQEhG6uBg==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/nodable"
+        }
+      ],
+      "license": "MIT"
+    },
     "node_modules/@playwright/test": {
       "version": "1.61.1",
       "devOptional": true,
       "license": "Apache-2.0",
       "dependencies": {
         "playwright": "1.61.1"
       },
       "bin": {
         "playwright": "cli.js"
       },
@@ -3319,20 +3334,33 @@
       "dependencies": {
         "color-convert": "^2.0.1"
       },
       "engines": {
         "node": ">=8"
       },
       "funding": {
         "url": "https://github.com/chalk/ansi-styles?sponsor=1"
       }
     },
+    "node_modules/anynum": {
+      "version": "1.0.1",
+      "resolved": "https://registry.npmjs.org/anynum/-/anynum-1.0.1.tgz",
+      "integrity": "sha512-N6//FLET/tXYNM/F6ABca1oH6fWB+KlTt909Le28WMDBk8oaT4vY17DCrwg2MvmuqUKt3Ni4N5dGJ/EoBgcO6A==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/NaturalIntelligence"
+        }
+      ],
+      "license": "MIT"
+    },
     "node_modules/argparse": {
       "version": "2.0.1",
       "resolved": "https://registry.npmjs.org/argparse/-/argparse-2.0.1.tgz",
       "integrity": "sha512-8+9WqebbFzpX9OR+Wa6O29asIogeRMzcGtAINdpMHHyAg10f05aSFVBbcEqGf/PXw1EjAZ+q2/bEBg3DvurK3Q==",
       "dev": true,
       "license": "Python-2.0"
     },
     "node_modules/aria-query": {
       "version": "5.3.0",
       "dev": true,
@@ -3367,20 +3395,27 @@
     "node_modules/baseline-browser-mapping": {
       "version": "2.10.43",
       "license": "Apache-2.0",
       "bin": {
         "baseline-browser-mapping": "dist/cli.cjs"
       },
       "engines": {
         "node": ">=6.0.0"
       }
     },
+    "node_modules/boolbase": {
+      "version": "1.0.0",
+      "resolved": "https://registry.npmjs.org/boolbase/-/boolbase-1.0.0.tgz",
+      "integrity": "sha512-JZOSA7Mo9sNGB8+UjSgzdLtokWAky1zbztM3WRLCbZ70/3cTANmQmOdR7y2g+J0e2WXywy1yS468tY+IruqEww==",
+      "dev": true,
+      "license": "ISC"
+    },
     "node_modules/brace-expansion": {
       "version": "1.1.16",
       "resolved": "https://registry.npmjs.org/brace-expansion/-/brace-expansion-1.1.16.tgz",
       "integrity": "sha512-IDw48K2/2kRkg9LdJxurvq3lV3aBgq0REY89duEqFRthjlPdXHKMj7EnQOXVckxzgisinf3nHfrcE2FufFLXMw==",
       "dev": true,
       "license": "MIT",
       "dependencies": {
         "balanced-match": "^1.0.0",
         "concat-map": "0.0.1"
       }
@@ -3423,20 +3458,100 @@
         "ansi-styles": "^4.1.0",
         "supports-color": "^7.1.0"
       },
       "engines": {
         "node": ">=10"
       },
       "funding": {
         "url": "https://github.com/chalk/chalk?sponsor=1"
       }
     },
+    "node_modules/cheerio": {
+      "version": "1.2.0",
+      "resolved": "https://registry.npmjs.org/cheerio/-/cheerio-1.2.0.tgz",
+      "integrity": "sha512-WDrybc/gKFpTYQutKIK6UvfcuxijIZfMfXaYm8NMsPQxSYvf+13fXUJ4rztGGbJcBQ/GF55gvrZ0Bc0bj/mqvg==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "cheerio-select": "^2.1.0",
+        "dom-serializer": "^2.0.0",
+        "domhandler": "^5.0.3",
+        "domutils": "^3.2.2",
+        "encoding-sniffer": "^0.2.1",
+        "htmlparser2": "^10.1.0",
+        "parse5": "^7.3.0",
+        "parse5-htmlparser2-tree-adapter": "^7.1.0",
+        "parse5-parser-stream": "^7.1.2",
+        "undici": "^7.19.0",
+        "whatwg-mimetype": "^4.0.0"
+      },
+      "engines": {
+        "node": ">=20.18.1"
+      },
+      "funding": {
+        "url": "https://github.com/cheeriojs/cheerio?sponsor=1"
+      }
+    },
+    "node_modules/cheerio-select": {
+      "version": "2.1.0",
+      "resolved": "https://registry.npmjs.org/cheerio-select/-/cheerio-select-2.1.0.tgz",
+      "integrity": "sha512-9v9kG0LvzrlcungtnJtpGNxY+fzECQKhK4EGJX2vByejiMX84MFNQw4UxPJl3bFbTMw+Dfs37XaIkCwTZfLh4g==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "dependencies": {
+        "boolbase": "^1.0.0",
+        "css-select": "^5.1.0",
+        "css-what": "^6.1.0",
+        "domelementtype": "^2.3.0",
+        "domhandler": "^5.0.3",
+        "domutils": "^3.0.1"
+      },
+      "funding": {
+        "url": "https://github.com/sponsors/fb55"
+      }
+    },
+    "node_modules/cheerio/node_modules/entities": {
+      "version": "6.0.1",
+      "resolved": "https://registry.npmjs.org/entities/-/entities-6.0.1.tgz",
+      "integrity": "sha512-aN97NXWF6AWBTahfVOIrB/NShkzi5H7F9r1s9mD3cDj4Ko5f2qhhVoYMibXF7GlLveb/D2ioWay8lxI97Ven3g==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "engines": {
+        "node": ">=0.12"
+      },
+      "funding": {
+        "url": "https://github.com/fb55/entities?sponsor=1"
+      }
+    },
+    "node_modules/cheerio/node_modules/parse5": {
+      "version": "7.3.0",
+      "resolved": "https://registry.npmjs.org/parse5/-/parse5-7.3.0.tgz",
+      "integrity": "sha512-IInvU7fabl34qmi9gY8XOVxhYyMyuH2xUNpb2q8/Y+7552KlejkRvqvD19nMoUW/uQGGbqNpA6Tufu5FL5BZgw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "entities": "^6.0.0"
+      },
+      "funding": {
+        "url": "https://github.com/inikulin/parse5?sponsor=1"
+      }
+    },
+    "node_modules/cheerio/node_modules/whatwg-mimetype": {
+      "version": "4.0.0",
+      "resolved": "https://registry.npmjs.org/whatwg-mimetype/-/whatwg-mimetype-4.0.0.tgz",
+      "integrity": "sha512-QaKxh0eNIi2mE9p2vEdzfagOKHCcj1pJ56EEHGQOVxp8r9/iszLUUV7v89x9O1p/T+NlTM5W7jW6+cz4Fq1YVg==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">=18"
+      }
+    },
     "node_modules/color-convert": {
       "version": "2.0.1",
       "resolved": "https://registry.npmjs.org/color-convert/-/color-convert-2.0.1.tgz",
       "integrity": "sha512-RRECPsj7iu/xb5oKYcsFHSppFNnsj/52OVTRKb4zP5onXwVF3zVmmToNcOfGC+CRDpfK/U584fMg38ZHCaElKQ==",
       "dev": true,
       "license": "MIT",
       "dependencies": {
         "color-name": "~1.1.4"
       },
       "engines": {
@@ -3509,20 +3624,37 @@
       "dependencies": {
         "isexe": "^2.0.0"
       },
       "bin": {
         "node-which": "bin/node-which"
       },
       "engines": {
         "node": ">= 8"
       }
     },
+    "node_modules/css-select": {
+      "version": "5.2.2",
+      "resolved": "https://registry.npmjs.org/css-select/-/css-select-5.2.2.tgz",
+      "integrity": "sha512-TizTzUddG/xYLA3NXodFM0fSbNizXjOKhqiQQwvhlspadZokn1KDy0NZFS0wuEubIYAV5/c1/lAr0TaaFXEXzw==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "dependencies": {
+        "boolbase": "^1.0.0",
+        "css-what": "^6.1.0",
+        "domhandler": "^5.0.2",
+        "domutils": "^3.0.1",
+        "nth-check": "^2.0.1"
+      },
+      "funding": {
+        "url": "https://github.com/sponsors/fb55"
+      }
+    },
     "node_modules/css-tree": {
       "version": "3.2.1",
       "dev": true,
       "license": "MIT",
       "dependencies": {
         "mdn-data": "2.27.1",
         "source-map-js": "^1.2.1"
       },
       "engines": {
         "node": "^10 || ^12.20.0 || ^14.13.0 || >=15.0.0"
@@ -3534,20 +3666,33 @@
       "license": "CC0-1.0"
     },
     "node_modules/css-tree/node_modules/source-map-js": {
       "version": "1.2.1",
       "dev": true,
       "license": "BSD-3-Clause",
       "engines": {
         "node": ">=0.10.0"
       }
     },
+    "node_modules/css-what": {
+      "version": "6.2.2",
+      "resolved": "https://registry.npmjs.org/css-what/-/css-what-6.2.2.tgz",
+      "integrity": "sha512-u/O3vwbptzhMs3L1fQE82ZSLHQQfto5gyZzwteVIEyeaY5Fc7R4dapF/BvRoSYFeqfBk4m0V1Vafq5Pjv25wvA==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "engines": {
+        "node": ">= 6"
+      },
+      "funding": {
+        "url": "https://github.com/sponsors/fb55"
+      }
+    },
     "node_modules/css.escape": {
       "version": "1.5.1",
       "dev": true,
       "license": "MIT"
     },
     "node_modules/data-urls": {
       "version": "7.0.0",
       "dev": true,
       "license": "MIT",
       "dependencies": {
@@ -3577,20 +3722,106 @@
     "node_modules/debug/node_modules/ms": {
       "version": "2.1.3",
       "dev": true,
       "license": "MIT"
     },
     "node_modules/decimal.js": {
       "version": "10.6.0",
       "dev": true,
       "license": "MIT"
     },
+    "node_modules/dom-serializer": {
+      "version": "2.0.0",
+      "resolved": "https://registry.npmjs.org/dom-serializer/-/dom-serializer-2.0.0.tgz",
+      "integrity": "sha512-wIkAryiqt/nV5EQKqQpo3SToSOV9J0DnbJqwK7Wv/Trc92zIAYZ4FlMu+JPFW1DfGFt81ZTCGgDEabffXeLyJg==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "domelementtype": "^2.3.0",
+        "domhandler": "^5.0.2",
+        "entities": "^4.2.0"
+      },
+      "funding": {
+        "url": "https://github.com/cheeriojs/dom-serializer?sponsor=1"
+      }
+    },
+    "node_modules/domelementtype": {
+      "version": "2.3.0",
+      "resolved": "https://registry.npmjs.org/domelementtype/-/domelementtype-2.3.0.tgz",
+      "integrity": "sha512-OLETBj6w0OsagBwdXnPdN0cnMfF9opN69co+7ZrbfPGrdpPVNBUj02spi6B1N7wChLQiPn4CSH/zJvXw56gmHw==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/fb55"
+        }
+      ],
+      "license": "BSD-2-Clause"
+    },
+    "node_modules/domhandler": {
+      "version": "5.0.3",
+      "resolved": "https://registry.npmjs.org/domhandler/-/domhandler-5.0.3.tgz",
+      "integrity": "sha512-cgwlv/1iFQiFnU96XXgROh8xTeetsnJiDsTc7TYCLFd9+/WNkIqPTxiM/8pSd8VIrhXGTf1Ny1q1hquVqDJB5w==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "dependencies": {
+        "domelementtype": "^2.3.0"
+      },
+      "engines": {
+        "node": ">= 4"
+      },
+      "funding": {
+        "url": "https://github.com/fb55/domhandler?sponsor=1"
+      }
+    },
+    "node_modules/domutils": {
+      "version": "3.2.2",
+      "resolved": "https://registry.npmjs.org/domutils/-/domutils-3.2.2.tgz",
+      "integrity": "sha512-6kZKyUajlDuqlHKVX1w7gyslj9MPIXzIFiz/rGu35uC1wMi+kMhQwGhl4lt9unC9Vb9INnY9Z3/ZA3+FhASLaw==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "dependencies": {
+        "dom-serializer": "^2.0.0",
+        "domelementtype": "^2.3.0",
+        "domhandler": "^5.0.3"
+      },
+      "funding": {
+        "url": "https://github.com/fb55/domutils?sponsor=1"
+      }
+    },
+    "node_modules/encoding-sniffer": {
+      "version": "0.2.1",
+      "resolved": "https://registry.npmjs.org/encoding-sniffer/-/encoding-sniffer-0.2.1.tgz",
+      "integrity": "sha512-5gvq20T6vfpekVtqrYQsSCFZ1wEg5+wW0/QaZMWkFr6BqD3NfKs0rLCx4rrVlSWJeZb5NBJgVLswK/w2MWU+Gw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "iconv-lite": "^0.6.3",
+        "whatwg-encoding": "^3.1.1"
+      },
+      "funding": {
+        "url": "https://github.com/fb55/encoding-sniffer?sponsor=1"
+      }
+    },
+    "node_modules/entities": {
+      "version": "4.5.0",
+      "resolved": "https://registry.npmjs.org/entities/-/entities-4.5.0.tgz",
+      "integrity": "sha512-V0hjH4dGPh9Ao5p0MoRY6BVqtwCjhz6vI5LT8AJ55H+4g9/4vbHx1I54fS0XuclLhDHArPQCiMjDxjaL8fPxhw==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "engines": {
+        "node": ">=0.12"
+      },
+      "funding": {
+        "url": "https://github.com/fb55/entities?sponsor=1"
+      }
+    },
     "node_modules/es-module-lexer": {
       "version": "2.3.1",
       "dev": true,
       "license": "MIT"
     },
     "node_modules/esbuild": {
       "version": "0.28.1",
       "resolved": "https://registry.npmjs.org/esbuild/-/esbuild-0.28.1.tgz",
       "integrity": "sha512-HrJrvZv5ayxBzPfwphOoNzkzOIIlifzk0KJrGK2c8R4+LKpMtpYLQeUdjnwjWv/LZlkH2laZk+4w78pi99D4Vw==",
       "dev": true,
@@ -8256,20 +8487,61 @@
       "license": "Apache-2.0",
       "engines": {
         "node": ">=12.0.0"
       }
     },
     "node_modules/fast-deep-equal": {
       "version": "3.1.3",
       "dev": true,
       "license": "MIT"
     },
+    "node_modules/fast-xml-builder": {
+      "version": "1.3.0",
+      "resolved": "https://registry.npmjs.org/fast-xml-builder/-/fast-xml-builder-1.3.0.tgz",
+      "integrity": "sha512-F74cZEdCvuw9P41GAC3rod4X04jjWGM1JPEv/GWSqFTWLsdyMSBMBMlm9Hk3GLBgLBbdBNY8yee0pQh2RBVESQ==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/NaturalIntelligence"
+        }
+      ],
+      "license": "MIT",
+      "dependencies": {
+        "path-expression-matcher": "^1.6.2",
+        "xml-naming": "^0.3.0"
+      }
+    },
+    "node_modules/fast-xml-parser": {
+      "version": "5.10.0",
+      "resolved": "https://registry.npmjs.org/fast-xml-parser/-/fast-xml-parser-5.10.0.tgz",
+      "integrity": "sha512-SLhnTEqE5QpJHq/6zl9bsmImEP2adv+y6Wy+cJa7nVTRzQh1OZfCe9k29M5xN74LWnu0xa1zrUrq3KnOKl92Fg==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/NaturalIntelligence"
+        }
+      ],
+      "license": "MIT",
+      "dependencies": {
+        "@nodable/entities": "^2.2.0",
+        "fast-xml-builder": "^1.2.0",
+        "is-unsafe": "^2.0.0",
+        "path-expression-matcher": "^1.6.2",
+        "strnum": "^2.4.1",
+        "xml-naming": "^0.3.0"
+      },
+      "bin": {
+        "fxparser": "src/cli/cli.js"
+      }
+    },
     "node_modules/file-entry-cache": {
       "version": "8.0.0",
       "dev": true,
       "license": "MIT",
       "dependencies": {
         "flat-cache": "^4.0.0"
       },
       "engines": {
         "node": ">=16.0.0"
       }
@@ -8466,20 +8738,66 @@
       "version": "6.0.0",
       "dev": true,
       "license": "MIT",
       "dependencies": {
         "@exodus/bytes": "^1.6.0"
       },
       "engines": {
         "node": "^20.19.0 || ^22.12.0 || >=24.0.0"
       }
     },
+    "node_modules/htmlparser2": {
+      "version": "10.1.0",
+      "resolved": "https://registry.npmjs.org/htmlparser2/-/htmlparser2-10.1.0.tgz",
+      "integrity": "sha512-VTZkM9GWRAtEpveh7MSF6SjjrpNVNNVJfFup7xTY3UpFtm67foy9HDVXneLtFVt4pMz5kZtgNcvCniNFb1hlEQ==",
+      "dev": true,
+      "funding": [
+        "https://github.com/fb55/htmlparser2?sponsor=1",
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/fb55"
+        }
+      ],
+      "license": "MIT",
+      "dependencies": {
+        "domelementtype": "^2.3.0",
+        "domhandler": "^5.0.3",
+        "domutils": "^3.2.2",
+        "entities": "^7.0.1"
+      }
+    },
+    "node_modules/htmlparser2/node_modules/entities": {
+      "version": "7.0.1",
+      "resolved": "https://registry.npmjs.org/entities/-/entities-7.0.1.tgz",
+      "integrity": "sha512-TWrgLOFUQTH994YUyl1yT4uyavY5nNB5muff+RtWaqNVCAK408b5ZnnbNAUEWLTCpum9w6arT70i1XdQ4UeOPA==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "engines": {
+        "node": ">=0.12"
+      },
+      "funding": {
+        "url": "https://github.com/fb55/entities?sponsor=1"
+      }
+    },
+    "node_modules/iconv-lite": {
+      "version": "0.6.3",
+      "resolved": "https://registry.npmjs.org/iconv-lite/-/iconv-lite-0.6.3.tgz",
+      "integrity": "sha512-4fCk79wshMdzMp2rH06qWrJE4iolqLhCUH+OiuIgU++RB0+94NlDL81atO7GX55uUKueo0txHNtvEyI6D7WdMw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "safer-buffer": ">= 2.1.2 < 3.0.0"
+      },
+      "engines": {
+        "node": ">=0.10.0"
+      }
+    },
     "node_modules/ignore": {
       "version": "5.3.2",
       "dev": true,
       "license": "MIT",
       "engines": {
         "node": ">= 4"
       }
     },
     "node_modules/import-fresh": {
       "version": "3.3.1",
@@ -8523,20 +8841,33 @@
       "license": "MIT",
       "engines": {
         "node": ">=0.10.0"
       }
     },
     "node_modules/is-potential-custom-element-name": {
       "version": "1.0.1",
       "dev": true,
       "license": "MIT"
     },
+    "node_modules/is-unsafe": {
+      "version": "2.0.0",
+      "resolved": "https://registry.npmjs.org/is-unsafe/-/is-unsafe-2.0.0.tgz",
+      "integrity": "sha512-2LdV822R+wmI86unXA93WCFpL6g+av8ynWk0nrHyJqGop5VoocYsSLFgN8jrfalT6iGeLNM4KXuVSsULP53kEA==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/NaturalIntelligence"
+        }
+      ],
+      "license": "MIT"
+    },
     "node_modules/js-yaml": {
       "version": "4.3.0",
       "resolved": "https://registry.npmjs.org/js-yaml/-/js-yaml-4.3.0.tgz",
       "integrity": "sha512-1td788aAnnZ5qs7V2QIRl1owjtYpbKt749Y3xauqQgwIIGF/xXWz1wMTEBx5O3LK3lXLVuqXPdPxj2BoFHaW9Q==",
       "dev": true,
       "funding": [
         {
           "type": "github",
           "url": "https://github.com/sponsors/puzrin"
         },
@@ -8954,20 +9285,33 @@
           "optional": true
         },
         "babel-plugin-react-compiler": {
           "optional": true
         },
         "sass": {
           "optional": true
         }
       }
     },
+    "node_modules/nth-check": {
+      "version": "2.1.1",
+      "resolved": "https://registry.npmjs.org/nth-check/-/nth-check-2.1.1.tgz",
+      "integrity": "sha512-lqjrjmaOoAnWfMmBPL+XNnynZh2+swxiX3WUE0s4yEHI6m+AwrK2UZOimIRl3X/4QctVqS8AiZjFqyOGrMXb/w==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "dependencies": {
+        "boolbase": "^1.0.0"
+      },
+      "funding": {
+        "url": "https://github.com/fb55/nth-check?sponsor=1"
+      }
+    },
     "node_modules/obug": {
       "version": "2.1.3",
       "dev": true,
       "funding": [
         "https://github.com/sponsors/sxzz",
         "https://opencollective.com/debug"
       ],
       "license": "MIT",
       "engines": {
         "node": ">=12.20.0"
@@ -9024,31 +9368,126 @@
       "version": "8.0.1",
       "dev": true,
       "license": "MIT",
       "dependencies": {
         "entities": "^8.0.0"
       },
       "funding": {
         "url": "https://github.com/inikulin/parse5?sponsor=1"
       }
     },
+    "node_modules/parse5-htmlparser2-tree-adapter": {
+      "version": "7.1.0",
+      "resolved": "https://registry.npmjs.org/parse5-htmlparser2-tree-adapter/-/parse5-htmlparser2-tree-adapter-7.1.0.tgz",
+      "integrity": "sha512-ruw5xyKs6lrpo9x9rCZqZZnIUntICjQAd0Wsmp396Ul9lN/h+ifgVV1x1gZHi8euej6wTfpqX8j+BFQxF0NS/g==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "domhandler": "^5.0.3",
+        "parse5": "^7.0.0"
+      },
+      "funding": {
+        "url": "https://github.com/inikulin/parse5?sponsor=1"
+      }
+    },
+    "node_modules/parse5-htmlparser2-tree-adapter/node_modules/entities": {
+      "version": "6.0.1",
+      "resolved": "https://registry.npmjs.org/entities/-/entities-6.0.1.tgz",
+      "integrity": "sha512-aN97NXWF6AWBTahfVOIrB/NShkzi5H7F9r1s9mD3cDj4Ko5f2qhhVoYMibXF7GlLveb/D2ioWay8lxI97Ven3g==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "engines": {
+        "node": ">=0.12"
+      },
+      "funding": {
+        "url": "https://github.com/fb55/entities?sponsor=1"
+      }
+    },
+    "node_modules/parse5-htmlparser2-tree-adapter/node_modules/parse5": {
+      "version": "7.3.0",
+      "resolved": "https://registry.npmjs.org/parse5/-/parse5-7.3.0.tgz",
+      "integrity": "sha512-IInvU7fabl34qmi9gY8XOVxhYyMyuH2xUNpb2q8/Y+7552KlejkRvqvD19nMoUW/uQGGbqNpA6Tufu5FL5BZgw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "entities": "^6.0.0"
+      },
+      "funding": {
+        "url": "https://github.com/inikulin/parse5?sponsor=1"
+      }
+    },
+    "node_modules/parse5-parser-stream": {
+      "version": "7.1.2",
+      "resolved": "https://registry.npmjs.org/parse5-parser-stream/-/parse5-parser-stream-7.1.2.tgz",
+      "integrity": "sha512-JyeQc9iwFLn5TbvvqACIF/VXG6abODeB3Fwmv/TGdLk2LfbWkaySGY72at4+Ty7EkPZj854u4CrICqNk2qIbow==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "parse5": "^7.0.0"
+      },
+      "funding": {
+        "url": "https://github.com/inikulin/parse5?sponsor=1"
+      }
+    },
+    "node_modules/parse5-parser-stream/node_modules/entities": {
+      "version": "6.0.1",
+      "resolved": "https://registry.npmjs.org/entities/-/entities-6.0.1.tgz",
+      "integrity": "sha512-aN97NXWF6AWBTahfVOIrB/NShkzi5H7F9r1s9mD3cDj4Ko5f2qhhVoYMibXF7GlLveb/D2ioWay8lxI97Ven3g==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "engines": {
+        "node": ">=0.12"
+      },
+      "funding": {
+        "url": "https://github.com/fb55/entities?sponsor=1"
+      }
+    },
+    "node_modules/parse5-parser-stream/node_modules/parse5": {
+      "version": "7.3.0",
+      "resolved": "https://registry.npmjs.org/parse5/-/parse5-7.3.0.tgz",
+      "integrity": "sha512-IInvU7fabl34qmi9gY8XOVxhYyMyuH2xUNpb2q8/Y+7552KlejkRvqvD19nMoUW/uQGGbqNpA6Tufu5FL5BZgw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "entities": "^6.0.0"
+      },
+      "funding": {
+        "url": "https://github.com/inikulin/parse5?sponsor=1"
+      }
+    },
     "node_modules/parse5/node_modules/entities": {
       "version": "8.0.0",
       "dev": true,
       "license": "BSD-2-Clause",
       "engines": {
         "node": ">=20.19.0"
       },
       "funding": {
         "url": "https://github.com/fb55/entities?sponsor=1"
       }
     },
+    "node_modules/path-expression-matcher": {
+      "version": "1.6.2",
+      "resolved": "https://registry.npmjs.org/path-expression-matcher/-/path-expression-matcher-1.6.2.tgz",
+      "integrity": "sha512-enSlaiat05iasnzmgNxRj8reFdj3puY2QpNgP1aPIaVfT6nn9ICuPoFlKHk8EN22HcwewshO+mN2DGbkCEOtqQ==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/NaturalIntelligence"
+        }
+      ],
+      "license": "MIT",
+      "engines": {
+        "node": ">=14.0.0"
+      }
+    },
     "node_modules/pathe": {
       "version": "2.0.3",
       "dev": true,
       "license": "MIT"
     },
     "node_modules/picocolors": {
       "version": "1.1.1",
       "license": "ISC"
     },
     "node_modules/playwright": {
@@ -9292,20 +9731,27 @@
     "node_modules/resolve-from": {
       "version": "4.0.0",
       "resolved": "https://registry.npmjs.org/resolve-from/-/resolve-from-4.0.0.tgz",
       "integrity": "sha512-pb/MYmXstAkysRFx8piNI1tGFNQIFA3vkE3Gq4EuA1dF6gHp/+vgZqsCGJapvy8N3Q+4o7FwvquPJcnZ7RYy4g==",
       "dev": true,
       "license": "MIT",
       "engines": {
         "node": ">=4"
       }
     },
+    "node_modules/safer-buffer": {
+      "version": "2.1.2",
+      "resolved": "https://registry.npmjs.org/safer-buffer/-/safer-buffer-2.1.2.tgz",
+      "integrity": "sha512-YZo3K82SD7Riyi0E1EQPojLz7kpepnSQI9IyPbHHg1XXXevb5dJI7tpyN2ADxGcQbHG7vcyRHk0cbwqcQriUtg==",
+      "dev": true,
+      "license": "MIT"
+    },
     "node_modules/saxes": {
       "version": "6.0.0",
       "dev": true,
       "license": "ISC",
       "dependencies": {
         "xmlchars": "^2.2.0"
       },
       "engines": {
         "node": ">=v12.22.7"
       }
@@ -9413,20 +9859,36 @@
       "integrity": "sha512-6fPc+R4ihwqP6N/aIv2f1gMH8lOVtWQHoqC4yK6oSDVVocumAsfCqjkXnqiYMhmMwS/mEHLp7Vehlt3ql6lEig==",
       "dev": true,
       "license": "MIT",
       "engines": {
         "node": ">=8"
       },
       "funding": {
         "url": "https://github.com/sponsors/sindresorhus"
       }
     },
+    "node_modules/strnum": {
+      "version": "2.4.1",
+      "resolved": "https://registry.npmjs.org/strnum/-/strnum-2.4.1.tgz",
+      "integrity": "sha512-M9eUSMT2dCB2cTNPG7UYj6KuK7RJR2SN2+yCV/fTW3xzTCS6EaGZ5pSMgDIjB7r8zSfTGk+dvvn9rTjpVS9Mwg==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/NaturalIntelligence"
+        }
+      ],
+      "license": "MIT",
+      "dependencies": {
+        "anynum": "^1.0.1"
+      }
+    },
     "node_modules/styled-jsx": {
       "version": "5.1.6",
       "license": "MIT",
       "dependencies": {
         "client-only": "0.0.1"
       },
       "engines": {
         "node": ">= 12.0.0"
       },
       "peerDependencies": {
@@ -9986,20 +10448,34 @@
       }
     },
     "node_modules/webidl-conversions": {
       "version": "8.0.1",
       "dev": true,
       "license": "BSD-2-Clause",
       "engines": {
         "node": ">=20"
       }
     },
+    "node_modules/whatwg-encoding": {
+      "version": "3.1.1",
+      "resolved": "https://registry.npmjs.org/whatwg-encoding/-/whatwg-encoding-3.1.1.tgz",
+      "integrity": "sha512-6qN4hJdMwfYBtE3YBTTHhoeuUrDBPZmbQaxWAqSALV/MeEnR5z1xd8UKud2RAkFoPkmB+hli1TZSnyi84xz1vQ==",
+      "deprecated": "Use @exodus/bytes instead for a more spec-conformant and faster implementation",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "iconv-lite": "0.6.3"
+      },
+      "engines": {
+        "node": ">=18"
+      }
+    },
     "node_modules/whatwg-mimetype": {
       "version": "5.0.0",
       "dev": true,
       "license": "MIT",
       "engines": {
         "node": ">=20"
       }
     },
     "node_modules/whatwg-url": {
       "version": "16.0.1",
@@ -10059,20 +10535,36 @@
       "license": "MIT"
     },
     "node_modules/xml-name-validator": {
       "version": "5.0.0",
       "dev": true,
       "license": "Apache-2.0",
       "engines": {
         "node": ">=18"
       }
     },
+    "node_modules/xml-naming": {
+      "version": "0.3.0",
+      "resolved": "https://registry.npmjs.org/xml-naming/-/xml-naming-0.3.0.tgz",
+      "integrity": "sha512-ghig2TBE/H11aOVgmahA3MhimvkBr6JIYknH/Dhdk10nXwdbIqBJsbfMxpvFPG8bAw77gN29aQWvKpmVoPlvPQ==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/NaturalIntelligence"
+        }
+      ],
+      "license": "MIT",
+      "engines": {
+        "node": ">=16.0.0"
+      }
+    },
     "node_modules/zod": {
       "version": "4.4.3",
       "license": "MIT",
       "funding": {
         "url": "https://github.com/sponsors/colinhacks"
       }
     },
     "node_modules/zustand": {
       "version": "5.0.14",
       "license": "MIT",
diff --git a/package.json b/package.json
index 58c1569..8ff5bac 100644
--- a/package.json
+++ b/package.json
@@ -29,22 +29,24 @@
   "devDependencies": {
     "@axe-core/playwright": "4.12.1",
     "@playwright/test": "1.61.1",
     "@tailwindcss/postcss": "4.3.2",
     "@testing-library/jest-dom": "6.9.1",
     "@testing-library/react": "16.3.2",
     "@testing-library/user-event": "14.6.1",
     "@types/node": "26.1.1",
     "@types/react": "19.2.17",
     "@types/react-dom": "19.2.3",
+    "cheerio": "1.2.0",
     "eslint": "9.39.5",
     "eslint-config-next": "16.2.10",
+    "fast-xml-parser": "5.10.0",
     "jsdom": "29.1.1",
     "postcss": "8.5.19",
     "prettier": "3.9.5",
     "prettier-plugin-tailwindcss": "0.8.0",
     "tailwindcss": "4.3.2",
     "tsx": "4.23.1",
     "typescript": "6.0.3",
     "vitest": "4.1.10"
   },
   "overrides": {
diff --git a/public/images/categories/binder-systems.webp b/public/images/categories/binder-systems.webp
deleted file mode 100644
index 7b99438..0000000
Binary files a/public/images/categories/binder-systems.webp and /dev/null differ
diff --git a/public/images/categories/card-protection.webp b/public/images/categories/card-protection.webp
deleted file mode 100644
index 90142c8..0000000
Binary files a/public/images/categories/card-protection.webp and /dev/null differ
diff --git a/public/images/categories/coin-stamp-storage.webp b/public/images/categories/coin-stamp-storage.webp
deleted file mode 100644
index 4bfac86..0000000
Binary files a/public/images/categories/coin-stamp-storage.webp and /dev/null differ
diff --git a/public/images/categories/comic-protection.webp b/public/images/categories/comic-protection.webp
deleted file mode 100644
index a15bd74..0000000
Binary files a/public/images/categories/comic-protection.webp and /dev/null differ
diff --git a/public/images/categories/graded-storage.webp b/public/images/categories/graded-storage.webp
deleted file mode 100644
index 72a67f6..0000000
Binary files a/public/images/categories/graded-storage.webp and /dev/null differ
diff --git a/public/images/fallbacks/product-neutral.webp b/public/images/fallbacks/product-neutral.webp
deleted file mode 100644
index 4206e4e..0000000
Binary files a/public/images/fallbacks/product-neutral.webp and /dev/null differ
diff --git a/public/images/products/clearshield-standard-sleeves.webp b/public/images/products/clearshield-standard-sleeves.webp
deleted file mode 100644
index 1aa3489..0000000
Binary files a/public/images/products/clearshield-standard-sleeves.webp and /dev/null differ
diff --git a/public/images/products/comic-guard-kit.webp b/public/images/products/comic-guard-kit.webp
deleted file mode 100644
index d1b2958..0000000
Binary files a/public/images/products/comic-guard-kit.webp and /dev/null differ
diff --git a/public/images/products/comic-shell-one.webp b/public/images/products/comic-shell-one.webp
deleted file mode 100644
index a5c243f..0000000
Binary files a/public/images/products/comic-shell-one.webp and /dev/null differ
diff --git a/public/images/products/folio-nine-pocket.webp b/public/images/products/folio-nine-pocket.webp
deleted file mode 100644
index 6d1f999..0000000
Binary files a/public/images/products/folio-nine-pocket.webp and /dev/null differ
diff --git a/public/images/products/maglock-35-holder.webp b/public/images/products/maglock-35-holder.webp
deleted file mode 100644
index 3f1bbb9..0000000
Binary files a/public/images/products/maglock-35-holder.webp and /dev/null differ
diff --git a/public/images/products/numis-stamp-archive.webp b/public/images/products/numis-stamp-archive.webp
deleted file mode 100644
index be1aa73..0000000
Binary files a/public/images/products/numis-stamp-archive.webp and /dev/null differ
diff --git a/public/images/products/rigidvault-top-loaders.webp b/public/images/products/rigidvault-top-loaders.webp
deleted file mode 100644
index 07a1b13..0000000
Binary files a/public/images/products/rigidvault-top-loaders.webp and /dev/null differ
diff --git a/public/images/products/slab-archive-40.webp b/public/images/products/slab-archive-40.webp
deleted file mode 100644
index c81d472..0000000
Binary files a/public/images/products/slab-archive-40.webp and /dev/null differ
diff --git a/public/images/products/slab-display-duo.webp b/public/images/products/slab-display-duo.webp
deleted file mode 100644
index f1761ca..0000000
Binary files a/public/images/products/slab-display-duo.webp and /dev/null differ
diff --git a/public/images/products/zipfolio-360.webp b/public/images/products/zipfolio-360.webp
deleted file mode 100644
index 5ed940a..0000000
Binary files a/public/images/products/zipfolio-360.webp and /dev/null differ
diff --git a/src/catalog/research-schema.ts b/src/catalog/research-schema.ts
new file mode 100644
index 0000000..2245581
--- /dev/null
+++ b/src/catalog/research-schema.ts
@@ -0,0 +1,232 @@
+import { z } from "zod";
+
+import { categorySchema } from "./product-schema";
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
+const sourceIdSchema = z
+  .string()
+  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase kebab-case id");
+
+const knownValueSchema = z
+  .string()
+  .trim()
+  .min(1)
+  .refine((value) => !unavailableValues.has(value.toLowerCase()), {
+    message: "A verified value is required",
+  });
+
+const httpsUrlSchema = z.url().superRefine((value, context) => {
+  const url = new URL(value);
+
+  if (url.protocol !== "https:") {
+    context.addIssue({ code: "custom", message: "HTTPS is required" });
+  }
+
+  if (url.username || url.password) {
+    context.addIssue({
+      code: "custom",
+      message: "URL credentials are not allowed",
+    });
+  }
+});
+
+const httpsOriginSchema = httpsUrlSchema.superRefine((value, context) => {
+  const url = new URL(value);
+
+  if (value !== url.origin) {
+    context.addIssue({
+      code: "custom",
+      message: "Origin must not contain a path, query, fragment, or trailing slash",
+    });
+  }
+});
+
+const forbiddenProductPaths = [
+  "/cart/",
+  "/checkout/",
+  "/account/",
+  "/search/",
+  "/reviews/",
+  "/customer-photos/",
+];
+
+const productPathPatternSchema = z
+  .string()
+  .trim()
+  .min(2)
+  .superRefine((value, context) => {
+    if (!value.startsWith("^/")) {
+      context.addIssue({
+        code: "custom",
+        message: "Product path patterns must be anchored to the path root",
+      });
+      return;
+    }
+
+    let pattern: RegExp;
+    try {
+      pattern = new RegExp(value);
+    } catch {
+      context.addIssue({
+        code: "custom",
+        message: "Product path pattern must be a valid regular expression",
+      });
+      return;
+    }
+
+    if (forbiddenProductPaths.some((path) => pattern.test(path))) {
+      context.addIssue({
+        code: "custom",
+        message: "Product path pattern includes a prohibited route",
+      });
+    }
+  });
+
+const mediaRightsSchema = z.discriminatedUnion("status", [
+  z.object({ status: z.literal("pending") }).strict(),
+  z
+    .object({
+      status: z.literal("approved"),
+      evidence: knownValueSchema.min(8),
+    })
+    .strict(),
+  z
+    .object({
+      status: z.literal("denied"),
+      evidence: knownValueSchema.min(8).optional(),
+    })
+    .strict(),
+]);
+
+export const sourceRegistryEntrySchema = z
+  .object({
+    id: sourceIdSchema,
+    origin: httpsOriginSchema,
+    kind: z.enum(["manufacturer", "brand", "authorized-distributor"]),
+    trustTier: z.enum(["primary", "secondary"]),
+    robotsUrl: httpsUrlSchema,
+    sitemapUrls: z.array(httpsUrlSchema).min(1),
+    productPathPatterns: z.array(productPathPatternSchema).min(1),
+    crawlDelayMs: z.number().int().min(2_000),
+    mediaRights: mediaRightsSchema,
+    enabled: z.boolean(),
+  })
+  .strict()
+  .superRefine((source, context) => {
+    const crawlUrls = [source.robotsUrl, ...source.sitemapUrls];
+
+    crawlUrls.forEach((crawlUrl, index) => {
+      if (new URL(crawlUrl).origin !== source.origin) {
+        context.addIssue({
+          code: "custom",
+          path: index === 0 ? ["robotsUrl"] : ["sitemapUrls", index - 1],
+          message: "Crawl metadata must share the configured origin",
+        });
+      }
+    });
+  });
+
+export const sourceRegistrySchema = z
+  .array(sourceRegistryEntrySchema)
+  .min(1)
+  .superRefine((sources, context) => {
+    const sourceIds = new Set<string>();
+    const origins = new Set<string>();
+
+    sources.forEach((source, index) => {
+      if (sourceIds.has(source.id)) {
+        context.addIssue({
+          code: "custom",
+          path: [index, "id"],
+          message: `Duplicate source id: ${source.id}`,
+        });
+      }
+      sourceIds.add(source.id);
+
+      if (origins.has(source.origin)) {
+        context.addIssue({
+          code: "custom",
+          path: [index, "origin"],
+          message: `Duplicate source origin: ${source.origin}`,
+        });
+      }
+      origins.add(source.origin);
+    });
+  });
+
+const priceSchema = z.object({
+  amount: z.number().int().nonnegative(),
+  currency: z.literal("USD"),
+});
+
+const knownRecordSchema = z
+  .record(knownValueSchema, knownValueSchema)
+  .refine((record) => Object.keys(record).length > 0, {
+    message: "At least one verified value is required",
+  });
+
+const remoteMediaSchema = z
+  .object({
+    url: httpsUrlSchema,
+    width: z.number().int().positive().nullable(),
+    height: z.number().int().positive().nullable(),
+  })
+  .superRefine((media, context) => {
+    if ((media.width === null) !== (media.height === null)) {
+      context.addIssue({
+        code: "custom",
+        path: media.width === null ? ["width"] : ["height"],
+        message: "Remote media dimensions must be both known or both null",
+      });
+    }
+  });
+
+export const rawDiscoveredProductSchema = z
+  .object({
+    sourceId: sourceIdSchema,
+    sourceUrl: httpsUrlSchema,
+    brand: knownValueSchema,
+    title: knownValueSchema,
+    sku: knownValueSchema,
+    price: priceSchema.nullable(),
+    availability: z.enum([
+      "in-stock",
+      "low-stock",
+      "out-of-stock",
+      "unknown",
+    ]),
+    description: z.string().trim(),
+    specs: knownRecordSchema,
+    variants: z.array(
+      z.object({
+        sku: knownValueSchema,
+        title: knownValueSchema,
+        options: knownRecordSchema,
+      }),
+    ),
+    remoteMedia: z.array(remoteMediaSchema),
+    fetchedAt: z.iso.datetime(),
+  })
+  .strict();
+
+export const researchProductSchema = rawDiscoveredProductSchema.extend({
+  category: categorySchema,
+  materials: z.array(knownValueSchema).min(1),
+  dimensionsText: knownValueSchema,
+  capacity: knownValueSchema,
+  compatibility: z.array(knownValueSchema).min(1),
+  publishable: z.boolean(),
+  rejectionReasons: z.array(knownValueSchema),
+});
+
+export type SourceRegistryEntry = z.infer<typeof sourceRegistryEntrySchema>;
+export type ResearchProduct = z.infer<typeof researchProductSchema>;
diff --git a/tests/unit/catalog-research-schema.test.ts b/tests/unit/catalog-research-schema.test.ts
new file mode 100644
index 0000000..2d37409
--- /dev/null
+++ b/tests/unit/catalog-research-schema.test.ts
@@ -0,0 +1,305 @@
+import {
+  rawDiscoveredProductSchema,
+  researchProductSchema,
+  sourceRegistrySchema,
+} from "@/src/catalog/research-schema";
+import sourceRegistry from "@/data/catalog/source-registry.json";
+
+function makeSource(overrides: Record<string, unknown> = {}) {
+  return {
+    id: "bcw",
+    origin: "https://www.bcwsupplies.com",
+    kind: "manufacturer",
+    trustTier: "primary",
+    robotsUrl: "https://www.bcwsupplies.com/robots.txt",
+    sitemapUrls: ["https://www.bcwsupplies.com/sitemap.xml"],
+    productPathPatterns: ["^/products/(?:card-sleeves|toploaders)/"],
+    crawlDelayMs: 2_000,
+    mediaRights: { status: "pending" },
+    enabled: false,
+    ...overrides,
+  };
+}
+
+function makeRawProduct(overrides: Record<string, unknown> = {}) {
+  return {
+    sourceId: "bcw",
+    sourceUrl: "https://www.bcwsupplies.com/products/card-sleeves/1",
+    brand: "BCW",
+    title: "Standard Card Sleeves",
+    sku: "1-SSLV",
+    price: { amount: 299, currency: "USD" },
+    availability: "in-stock",
+    description: "Factual product description.",
+    specs: { Material: "Polypropylene", Size: "2.5 x 3.5 inches" },
+    variants: [
+      {
+        sku: "1-SSLV-100",
+        title: "Pack of 100",
+        options: { Pack: "100" },
+      },
+    ],
+    remoteMedia: [
+      {
+        url: "https://www.bcwsupplies.com/media/1-sslv.webp",
+        width: 1600,
+        height: 1600,
+      },
+    ],
+    fetchedAt: "2026-07-15T04:00:00.000Z",
+    ...overrides,
+  };
+}
+
+describe("sourceRegistrySchema", () => {
+  it("rejects a source without explicit media rights status", () => {
+    const result = sourceRegistrySchema.safeParse([
+      { id: "bad", origin: "https://example.com" },
+    ]);
+
+    expect(result.success).toBe(false);
+  });
+
+  it.each([
+    "http://example.com",
+    "ftp://example.com",
+    "https://example.com/products",
+    "https://example.com/?page=1",
+    "https://user:secret@example.com",
+  ])("rejects a non-canonical HTTPS origin %s", (origin) => {
+    expect(sourceRegistrySchema.safeParse([makeSource({ origin })]).success).toBe(
+      false,
+    );
+  });
+
+  it.each(["BCW", "bcw_supplies", "-bcw", "bcw-", "bcw--supplies", ""])(
+    "rejects invalid source id %j",
+    (id) => {
+      expect(sourceRegistrySchema.safeParse([makeSource({ id })]).success).toBe(
+        false,
+      );
+    },
+  );
+
+  it("rejects crawl delays below two seconds", () => {
+    expect(
+      sourceRegistrySchema.safeParse([makeSource({ crawlDelayMs: 1_999 })])
+        .success,
+    ).toBe(false);
+  });
+
+  it("rejects approved media without commercial-use evidence", () => {
+    expect(
+      sourceRegistrySchema.safeParse([
+        makeSource({ mediaRights: { status: "approved" } }),
+      ]).success,
+    ).toBe(false);
+  });
+
+  it("rejects pending media with fabricated evidence", () => {
+    expect(
+      sourceRegistrySchema.safeParse([
+        makeSource({
+          mediaRights: {
+            status: "pending",
+            evidence: "Unverified assumption about image reuse",
+          },
+        }),
+      ]).success,
+    ).toBe(false);
+  });
+
+  it.each([
+    ["id", [makeSource(), makeSource({ origin: "https://second.example" })]],
+    ["origin", [makeSource(), makeSource({ id: "second" })]],
+  ])("rejects duplicate source %s values", (_field, sources) => {
+    expect(sourceRegistrySchema.safeParse(sources).success).toBe(false);
+  });
+
+  it.each([
+    {
+      robotsUrl: "https://other.example/robots.txt",
+    },
+    {
+      sitemapUrls: ["https://other.example/sitemap.xml"],
+    },
+  ])("rejects cross-origin crawl metadata %#", (overrides) => {
+    expect(
+      sourceRegistrySchema.safeParse([makeSource(overrides)]).success,
+    ).toBe(false);
+  });
+
+  it.each([
+    "products/holder",
+    "^/cart/",
+    "^/checkout/",
+    "^/account/",
+    "^/search/",
+    "^/reviews/",
+    "^/customer-photos/",
+    "[invalid",
+  ])("rejects unsafe product path pattern %s", (productPathPattern) => {
+    expect(
+      sourceRegistrySchema.safeParse([
+        makeSource({ productPathPatterns: [productPathPattern] }),
+      ]).success,
+    ).toBe(false);
+  });
+
+  it("accepts only the seven reviewed official catalog sources", () => {
+    const parsedRegistry = sourceRegistrySchema.parse(sourceRegistry);
+
+    expect(parsedRegistry.map((source) => source.id)).toEqual([
+      "bcw",
+      "ultra-pro",
+      "lighthouse",
+      "vault-x",
+      "gamegenic",
+      "cardboard-gold",
+      "topps-supplies",
+    ]);
+    expect(parsedRegistry.map((source) => source.origin)).toEqual([
+      "https://www.bcwsupplies.com",
+      "https://ultrapro.com",
+      "https://www.lighthouse.us",
+      "https://us.vaultx.com",
+      "https://www.gamegenic.com",
+      "https://www.cardboardgold.com",
+      "https://www.topps.com",
+    ]);
+    expect(
+      parsedRegistry.every(
+        (source) =>
+          source.mediaRights.status === "pending" &&
+          !("evidence" in source.mediaRights),
+      ),
+    ).toBe(true);
+  });
+
+  it("enables only sources whose direct robots and sitemap preflight passed", () => {
+    const parsedRegistry = sourceRegistrySchema.parse(sourceRegistry);
+
+    expect(
+      parsedRegistry
+        .filter((source) => source.enabled)
+        .map((source) => source.id),
+    ).toEqual([
+      "bcw",
+      "ultra-pro",
+      "lighthouse",
+      "vault-x",
+      "gamegenic",
+      "cardboard-gold",
+    ]);
+  });
+
+  it.each([
+    ["bcw", "/magnetic-card-holder-35-pt"],
+    ["ultra-pro", "/products/35pt-uv-one-touch-magnetic-holder"],
+    ["lighthouse", "/coin-capsules-for-one-euro-coin-set.html"],
+    ["vault-x", "/products/rigid-toploaders-35pt"],
+    ["gamegenic", "/product/zip-up-ring-binder-slim/"],
+    ["cardboard-gold", "/card-saver-1.html"],
+    ["topps-supplies", "/products/soft-sleeve-top-loader-combo-pack-100-count"],
+  ])("uses a reviewed narrow product pattern for %s", (sourceId, path) => {
+    const parsedRegistry = sourceRegistrySchema.parse(sourceRegistry);
+    const source = parsedRegistry.find((entry) => entry.id === sourceId);
+
+    expect(source).toBeDefined();
+    expect(
+      source?.productPathPatterns.some((pattern) =>
+        new RegExp(pattern).test(path),
+      ),
+    ).toBe(true);
+  });
+
+  it("excludes transactional and user-generated routes from every source", () => {
+    const parsedRegistry = sourceRegistrySchema.parse(sourceRegistry);
+    const prohibitedPaths = [
+      "/checkout/",
+      "/cart/",
+      "/account/",
+      "/search/",
+      "/reviews/",
+      "/customer-photos/",
+      "/products/example/reviews",
+    ];
+
+    for (const source of parsedRegistry) {
+      for (const pattern of source.productPathPatterns) {
+        const productPattern = new RegExp(pattern);
+
+        for (const path of prohibitedPaths) {
+          expect(productPattern.test(path), `${source.id}: ${path}`).toBe(false);
+        }
+      }
+    }
+  });
+});
+
+describe("rawDiscoveredProductSchema", () => {
+  it.each(["", "   ", "unknown", "n/a", "not available", "tbd", "pending"])(
+    "rejects unknown SKU value %j",
+    (sku) => {
+      expect(
+        rawDiscoveredProductSchema.safeParse(makeRawProduct({ sku })).success,
+      ).toBe(false);
+    },
+  );
+
+  it.each([
+    {},
+    { Material: "" },
+    { Material: "unknown" },
+    { "": "Polypropylene" },
+  ])("rejects empty or unknown factual specs %#", (specs) => {
+    expect(
+      rawDiscoveredProductSchema.safeParse(makeRawProduct({ specs })).success,
+    ).toBe(false);
+  });
+
+  it("rejects a non-USD price", () => {
+    expect(
+      rawDiscoveredProductSchema.safeParse(
+        makeRawProduct({ price: { amount: 299, currency: "EUR" } }),
+      ).success,
+    ).toBe(false);
+  });
+
+  it.each([
+    [{ url: "http://example.com/image.webp", width: 1600, height: 1600 }],
+    [{ url: "not-a-url", width: 1600, height: 1600 }],
+    [{ url: "https://example.com/image.webp", width: 0, height: 1600 }],
+    [{ url: "https://example.com/image.webp", width: 1600.5, height: 1600 }],
+    [{ url: "https://example.com/image.webp", width: 1600, height: -1 }],
+    [{ url: "https://example.com/image.webp", width: null, height: 1600 }],
+  ])("rejects malformed remote media %#", (remoteMedia) => {
+    expect(
+      rawDiscoveredProductSchema.safeParse(makeRawProduct({ remoteMedia }))
+        .success,
+    ).toBe(false);
+  });
+});
+
+describe("researchProductSchema", () => {
+  it.each([
+    ["materials", ["unknown"]],
+    ["dimensionsText", "tbd"],
+    ["capacity", "unspecified"],
+    ["compatibility", ["n/a"]],
+  ])("rejects unknown normalized %s", (field, value) => {
+    const researchProduct = {
+      ...makeRawProduct(),
+      category: "card-protection",
+      materials: ["Polypropylene"],
+      dimensionsText: "2.5 x 3.5 inches",
+      capacity: "100 cards",
+      compatibility: ["Standard trading cards"],
+      publishable: false,
+      rejectionReasons: ["media-rights-pending"],
+      [field]: value,
+    };
+
+    expect(researchProductSchema.safeParse(researchProduct).success).toBe(false);
+  });
+});
`
