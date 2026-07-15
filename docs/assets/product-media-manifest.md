# VAULTED Product Media Manifest

## Ownership and source

- Source: OpenAI built-in image generation
- Created for: VAULTED storefront
- Rights status in catalog: `owned-generated`
- Asset class: original fictional product, category, and fallback mockups
- Third-party assets: none; no stock photography, licensed card art, brand media, or scraped imagery was used
- Generated: 2026-07-15
- Final format: locally normalized WebP using FFmpeg

## Prompt family

Every source used the `product-mockup` prompt family with a subject-specific description and the same production direction:

- Premium photorealistic ecommerce product photography on a clean warm-white seamless studio.
- Centered three-quarter or elevated three-quarter composition with the complete subject visible, generous padding, and a crisp silhouette.
- Controlled softbox lighting with restrained shadows and material-accurate highlights.
- Consistent Obsidian Archive styling: graphite or obsidian structural materials with restrained ultraviolet and icy-cyan edge accents only where natural.
- Empty protection, storage, or display gear only. No collectible art, cards, athletes, people, comic art, coins, stamps, grading-company marks, brands, packaging, text, pseudo-text, logos, or watermarks.

Category prompts arranged the empty products for their canonical category. The fallback prompt requested only an empty neutral display plinth.

## Exact file inventory

| File | Role | Dimensions |
| --- | --- | --- |
| `public/images/products/clearshield-standard-sleeves.webp` | Product | 1600 x 1600 |
| `public/images/products/rigidvault-top-loaders.webp` | Product | 1600 x 1600 |
| `public/images/products/maglock-35-holder.webp` | Product | 1600 x 1600 |
| `public/images/products/slab-archive-40.webp` | Product | 1600 x 1600 |
| `public/images/products/slab-display-duo.webp` | Product | 1600 x 1600 |
| `public/images/products/zipfolio-360.webp` | Product | 1600 x 1600 |
| `public/images/products/folio-nine-pocket.webp` | Product | 1600 x 1600 |
| `public/images/products/comic-guard-kit.webp` | Product | 1600 x 1600 |
| `public/images/products/comic-shell-one.webp` | Product | 1600 x 1600 |
| `public/images/products/numis-stamp-archive.webp` | Product | 1600 x 1600 |
| `public/images/categories/card-protection.webp` | Category | 1800 x 1200 |
| `public/images/categories/graded-storage.webp` | Category | 1800 x 1200 |
| `public/images/categories/binder-systems.webp` | Category | 1800 x 1200 |
| `public/images/categories/comic-protection.webp` | Category | 1800 x 1200 |
| `public/images/categories/coin-stamp-storage.webp` | Category | 1800 x 1200 |
| `public/images/fallbacks/product-neutral.webp` | Neutral fallback | 1600 x 1600 |

## Inspection and validation

Every final WebP was opened individually at original detail with the local image viewer after normalization. FFprobe also decoded every file and confirmed its codec and exact dimensions.

- [x] No watermark, logo, trademark, grading-company mark, brand, text, or pseudo-text.
- [x] No collectible content, licensed card art, athletes, people, comic art, coins, or stamps.
- [x] Correct product or category subject, with empty gear only.
- [x] Complete subject framing with generous padding and no cropped product.
- [x] No severe distortion; silhouettes and functional structures remain legible.
- [x] Consistent warm-white studio, controlled softbox lighting, and Obsidian Archive material direction.
- [x] Ten product files and the neutral fallback decode at exactly 1600 x 1600.
- [x] Five category files decode at exactly 1800 x 1200.

Inspection result: all 16 final files passed. The first Slab Archive source was rejected because dark holder centers could be mistaken for inserts; it was regenerated with visibly empty case compartments and fully transparent empty holders, then re-normalized and re-inspected successfully.
