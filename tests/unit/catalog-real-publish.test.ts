import {
  mkdirSync,
  rmSync,
  writeFileSync,
  readFileSync,
  existsSync,
  readdirSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createHash } from "node:crypto";

import { describe, expect, it, beforeEach, afterEach } from "vitest";

import { publishRealCatalog } from "@/scripts/catalog/publish-real-catalog";
import { researchProductSchema } from "@/src/catalog/research-schema";
import { catalogSchema } from "@/src/catalog/product-schema";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "");
}

function makeResearchProduct(
  overrides: Record<string, unknown> = {},
): ReturnType<typeof researchProductSchema.parse> {
  const base = {
    sourceId: "bcw",
    sourceUrl: "https://www.bcwsupplies.com/products/card-sleeves-standard",
    brand: "BCW",
    title: "Trading Card Soft Sleeves",
    sku: "1-SSLV-100",
    price: { amount: 1999, currency: "USD" },
    availability: "in-stock",
    description: "Premium soft sleeves for trading cards",
    specs: {
      Material: "Polypropylene",
      Dimensions: "2.625 x 3.625 in",
      Capacity: "100 sleeves",
      Compatibility: "Standard trading cards",
    },
    variants: [],
    remoteMedia: [
      {
        url: "https://www.bcwsupplies.com/media/sleeve-front.webp",
        width: 1600,
        height: 1600,
      },
    ],
    fetchedAt: "2026-07-15T04:00:00.000Z",
    category: "card-protection",
    materials: ["Polypropylene"],
    dimensionsText: "2.625 x 3.625 in",
    capacity: "100 sleeves",
    compatibility: ["Standard trading cards"],
    publishable: true,
    rejectionReasons: [],
    ...overrides,
  };
  return researchProductSchema.parse(base);
}

function makeMediaRightsEntry(overrides: Record<string, unknown> = {}) {
  return {
    remoteUrl: "https://www.bcwsupplies.com/media/sleeve-front.webp",
    localPath: "/media/products/imported/sleeve-front.webp",
    sha256: createHash("sha256").update("test").digest("hex"),
    width: 1600,
    height: 1600,
    altText: "BCW Trading Card Soft Sleeves front view",
    rightsStatus: "approved",
    evidence: "Written permission email 2026-07-01",
    reviewer: "compliance-team",
    ...overrides,
  };
}

describe("publish-real-catalog gate", () => {
  let workdir: string;
  let candidatesPath: string;
  let mediaRightsPath: string;
  let outputPath: string;

  beforeEach(() => {
    workdir = join(tmpdir(), `vaulted-publish-test-${Date.now()}`);
    mkdirSync(workdir, { recursive: true });
    candidatesPath = join(workdir, "research-candidates.json");
    mediaRightsPath = join(workdir, "media-rights.json");
    outputPath = join(workdir, "catalog.generated.json");
  });

  afterEach(() => {
    if (existsSync(workdir)) rmSync(workdir, { recursive: true, force: true });
  });

  it("rejects when no selected records have approved local media", () => {
    const products = [
      makeResearchProduct({
        publishable: false,
        rejectionReasons: ["media-rights-pending"],
      }),
    ];
    writeFileSync(
      candidatesPath,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          accepted: products,
          rejected: [],
        },
        null,
        2,
      ),
    );
    writeFileSync(mediaRightsPath, JSON.stringify([], null, 2));

    expect(() =>
      publishRealCatalog({
        candidatesPath,
        mediaRightsPath,
        outputPath,
        selectedIds: ["bcw-1-SSLV-100"],
        requireAtLeast: { products: 1, categories: 1 },
      }),
    ).toThrow(/not publishable/);
  });

  it("rejects when selected record has pending media rights", () => {
    const products = [makeResearchProduct({ publishable: true })];
    writeFileSync(
      candidatesPath,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          accepted: products,
          rejected: [],
        },
        null,
        2,
      ),
    );
    writeFileSync(
      mediaRightsPath,
      JSON.stringify(
        [makeMediaRightsEntry({ rightsStatus: "pending" })],
        null,
        2,
      ),
    );

    expect(() =>
      publishRealCatalog({
        candidatesPath,
        mediaRightsPath,
        outputPath,
        selectedIds: ["bcw-1-SSLV-100"],
        requireAtLeast: { products: 1, categories: 1 },
      }),
    ).toThrow(/Media rights pending/);
  });

  it("rejects when fewer than required products or categories", () => {
    const products = [
      makeResearchProduct(),
      makeResearchProduct({
        sku: "1-SSLV-101",
        sourceUrl: "https://www.bcwsupplies.com/products/other",
      }),
    ];
    writeFileSync(
      candidatesPath,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          accepted: products,
          rejected: [],
        },
        null,
        2,
      ),
    );
    writeFileSync(
      mediaRightsPath,
      JSON.stringify(
        [
          makeMediaRightsEntry({
            remoteUrl: "https://www.bcwsupplies.com/media/sleeve-front.webp",
          }),
          makeMediaRightsEntry({
            remoteUrl: "https://www.bcwsupplies.com/media/sleeve-back.webp",
            localPath: "/images/products/sleeve-back.webp",
          }),
        ],
        null,
        2,
      ),
    );

    expect(() =>
      publishRealCatalog({
        candidatesPath,
        mediaRightsPath,
        outputPath,
        selectedIds: ["bcw-1-SSLV-100"],
        requireAtLeast: { products: 2, categories: 1 },
      }),
    ).toThrow(/At least 2 products required/);
  });

  it("accepts a valid set with approved local media and writes catalog atomically", () => {
    const categories = [
      "card-protection",
      "graded-storage",
      "binder-systems",
      "comic-protection",
      "coin-stamp-storage",
    ];
    const products = categories.flatMap((cat, i) => [
      makeResearchProduct({
        sku: `SKU-A-${i}`,
        category: cat,
        title: `Product A ${i}`,
        sourceUrl: `https://www.bcwsupplies.com/products/a-${i}`,
        remoteMedia: [
          {
            url: `https://www.bcwsupplies.com/media/prod-${i}.webp`,
            width: 1600,
            height: 1600,
          },
        ],
      }),
      makeResearchProduct({
        sku: `SKU-B-${i}`,
        category: cat,
        title: `Product B ${i}`,
        sourceUrl: `https://www.bcwsupplies.com/products/b-${i}`,
        remoteMedia: [
          {
            url: `https://www.bcwsupplies.com/media/prod-${10 + i}.webp`,
            width: 1600,
            height: 1600,
          },
        ],
      }),
    ]);
    writeFileSync(
      candidatesPath,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          accepted: products,
          rejected: [],
        },
        null,
        2,
      ),
    );
    const mediaEntries = products.map((p) =>
      makeMediaRightsEntry({
        remoteUrl: p.remoteMedia[0].url,
        localPath: `/media/products/imported/${slugify(p.title)}.webp`,
      }),
    );
    writeFileSync(mediaRightsPath, JSON.stringify(mediaEntries, null, 2));

    const result = publishRealCatalog({
      candidatesPath,
      mediaRightsPath,
      outputPath,
      selectedIds: products.map((p) => `${p.sourceId}-${p.sku}`),
      requireAtLeast: { products: 10, categories: 5 },
    });

    expect(result.productsPublished).toBe(10);
    expect(result.categoriesCovered).toBe(5);
    expect(existsSync(outputPath)).toBe(true);

    const catalog = catalogSchema.parse(
      JSON.parse(readFileSync(outputPath, "utf8")),
    );
    expect(catalog.length).toBe(10);
    expect(catalog[0].rightsStatus).toBe("licensed-import");
    expect(catalog[0].media[0].src).toBe(
      "/media/products/imported/product-a-0.webp",
    );
  });

  it("writes through a sibling temporary file and leaves no residue on error", () => {
    const products = [makeResearchProduct()];
    writeFileSync(
      candidatesPath,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          accepted: products,
          rejected: [],
        },
        null,
        2,
      ),
    );
    writeFileSync(
      mediaRightsPath,
      JSON.stringify([makeMediaRightsEntry()], null, 2),
    );

    expect(() =>
      publishRealCatalog({
        candidatesPath,
        mediaRightsPath,
        outputPath,
        selectedIds: ["bcw-1-SSLV-100"],
        requireAtLeast: { products: 10, categories: 5 },
      }),
    ).toThrow(/At least 10 products required/);

    expect(existsSync(outputPath)).toBe(false);
    expect(
      readdirSync(workdir).filter((f) =>
        f.startsWith("catalog.generated.json.tmp-"),
      ),
    ).toHaveLength(0);
  });

  it("rejects duplicate SKU/handle/id/variantId in the output catalog", () => {
    const products = [
      makeResearchProduct({ sku: "SAME-SKU" }),
      makeResearchProduct({
        sku: "SAME-SKU",
        sourceUrl: "https://www.bcwsupplies.com/products/other",
      }),
    ];
    writeFileSync(
      candidatesPath,
      JSON.stringify(
        {
          generatedAt: new Date().toISOString(),
          accepted: products,
          rejected: [],
        },
        null,
        2,
      ),
    );
    writeFileSync(
      mediaRightsPath,
      JSON.stringify(
        [
          makeMediaRightsEntry({
            remoteUrl: "https://www.bcwsupplies.com/media/sleeve-front.webp",
            localPath: "/media/products/imported/img-0.webp",
          }),
          makeMediaRightsEntry({
            remoteUrl: "https://www.bcwsupplies.com/media/sleeve-back.webp",
            localPath: "/media/products/imported/img-1.webp",
          }),
        ],
        null,
        2,
      ),
    );

    expect(() =>
      publishRealCatalog({
        candidatesPath,
        mediaRightsPath,
        outputPath,
        selectedIds: ["bcw-SAME-SKU", "bcw-SAME-SKU"],
        requireAtLeast: { products: 2, categories: 1 },
      }),
    ).toThrow(/duplicate/i);
  });
});
