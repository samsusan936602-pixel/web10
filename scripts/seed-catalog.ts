import { mkdirSync, writeFileSync } from "node:fs";

import {
  catalogSchema,
  type ProductCategory,
} from "../src/catalog/product-schema";

const rows: Array<[string, string, ProductCategory, number, string, string]> = [
  [
    "clearshield-standard-sleeves",
    "ClearShield Standard Sleeves",
    "card-protection",
    999,
    "Polypropylene",
    "100 sleeves",
  ],
  [
    "rigidvault-top-loaders",
    "RigidVault Top Loaders",
    "card-protection",
    1499,
    "Rigid PVC",
    "25 holders",
  ],
  [
    "maglock-35-holder",
    "MagLock 35pt Holder",
    "card-protection",
    1999,
    "UV-resistant acrylic",
    "1 holder",
  ],
  [
    "slab-archive-40",
    "Slab Archive 40",
    "graded-storage",
    6999,
    "EVA and polyester",
    "40 graded cards",
  ],
  [
    "slab-display-duo",
    "Slab Display Duo",
    "graded-storage",
    2499,
    "Powder-coated aluminum",
    "2 graded cards",
  ],
  [
    "zipfolio-360",
    "ZipFolio 360",
    "binder-systems",
    3999,
    "Acid-free polypropylene",
    "360 cards",
  ],
  [
    "folio-nine-pocket",
    "Folio 9-Pocket Binder",
    "binder-systems",
    2999,
    "Polypropylene and polyester",
    "180 cards",
  ],
  [
    "comic-guard-kit",
    "Comic Guard Kit",
    "comic-protection",
    1899,
    "BOPP and buffered board",
    "25 comics",
  ],
  [
    "comic-shell-one",
    "ComicShell One",
    "comic-protection",
    3499,
    "PETG",
    "1 comic",
  ],
  [
    "numis-stamp-archive",
    "Numis & Stamp Archive",
    "coin-stamp-storage",
    7999,
    "Archival board and PET",
    "120 pieces",
  ],
];

const products = rows.map(
  ([handle, title, category, amount, material, capacity], index) => ({
    id: `product-${String(index + 1).padStart(2, "0")}`,
    handle,
    title: `${title} — Fictional Concept`,
    description: `${title} is a fictional VAULTED UI-development concept with authored demo specifications and pricing; it is not approved inventory or offered for sale.`,
    category,
    tags: [category, "vaulted-generated-concept", "ui-development-fixture"],
    featured: index < 8,
    options: [{ name: "Pack", values: ["Standard"] }],
    variants: [
      {
        id: `variant-${String(index + 1).padStart(2, "0")}`,
        sku: `VLT-${String(index + 1).padStart(3, "0")}-STD`,
        title: "Standard",
        options: { Pack: "Standard" },
        price: { amount, currency: "USD" as const },
        compareAtPrice: null,
        inventoryStatus: "in-stock" as const,
        availableQuantity: 50,
      },
    ],
    materials: [material],
    dimensions: {
      widthMm: 100 + index,
      heightMm: 150 + index,
      depthMm: 2 + index,
    },
    capacity,
    compatibility: [`Fictional ${category.replaceAll("-", " ")} concept`],
    protectionFeatures: [
      "Authored concept specification; performance has not been verified",
    ],
    careInstructions: ["Wipe with a clean dry microfiber cloth."],
    warnings: [
      "Fictional UI-development concept only; not approved inventory or offered for sale.",
    ],
    media: [
      {
        src: `/images/products/${handle}.webp`,
        width: 1600,
        height: 1600,
        alt: `Fictional VAULTED concept rendering of ${title} on a neutral studio background`,
      },
    ],
    sourceMetadata: {
      source: "VAULTED generated fictional concept fixture" as const,
      sourceUrl: "internal://vaulted/generated-concept-fixtures" as const,
    },
    rightsStatus: "owned-generated" as const,
    lastVerifiedAt: "2026-07-14",
  }),
);

const catalog = catalogSchema.parse(products);

mkdirSync("src/data", { recursive: true });
writeFileSync(
  "src/data/catalog.generated.json",
  `${JSON.stringify(catalog, null, 2)}\n`,
);
