import { describe, expect, it } from "vitest";

import {
  classifyResearchCategory,
  findProhibitedProductTerm,
} from "@/scripts/catalog/discovery/category-map";
import {
  deduplicateResearchProducts,
  normalizeResearchProduct,
} from "@/scripts/catalog/discovery/normalize";
import { researchProductSchema } from "@/src/catalog/research-schema";
import type {
  ResearchProduct,
  SourceRegistryEntry,
} from "@/src/catalog/research-schema";

function makeSource(overrides: Record<string, unknown> = {}) {
  return {
    id: "bcw",
    origin: "https://www.bcwsupplies.com",
    kind: "manufacturer",
    trustTier: "primary",
    robotsUrl: "https://www.bcwsupplies.com/robots.txt",
    sitemapUrls: ["https://www.bcwsupplies.com/sitemap.xml"],
    productPathPatterns: ["^/products/[a-z0-9-]+$"],
    crawlDelayMs: 2_000,
    mediaRights: { status: "pending" },
    enabled: true,
    ...overrides,
  } as SourceRegistryEntry;
}

function makeRaw(overrides: Record<string, unknown> = {}) {
  return {
    sourceId: "bcw",
    sourceUrl: "https://www.bcwsupplies.com/products/card-sleeves-standard",
    brand: "BCW",
    title: "Trading Card Soft Sleeves",
    sku: "1-SSLV-100",
    price: { amount: 299, currency: "USD" },
    availability: "in-stock",
    description: "",
    specs: {
      Material: "Polypropylene",
      Dimensions: "2.625 x 3.625 in",
      Capacity: "100 sleeves",
      Compatibility: "Standard trading cards",
    },
    variants: [],
    remoteMedia: [],
    fetchedAt: "2026-07-15T04:00:00.000Z",
    ...overrides,
  };
}

function acceptedProduct(
  raw: Record<string, unknown>,
  source = makeSource(),
): ResearchProduct {
  const result = normalizeResearchProduct(raw, source);
  if (result.status !== "accepted") {
    throw new Error(`Expected accepted, got: ${result.reasons.join(", ")}`);
  }
  return result.product;
}

function rejectionReasons(
  raw: Record<string, unknown>,
  source = makeSource(),
): string[] {
  const result = normalizeResearchProduct(raw, source);
  if (result.status !== "rejected") {
    throw new Error("Expected rejected result");
  }
  return result.reasons;
}

describe("classifyResearchCategory", () => {
  it("assigns exactly one category when type and compatibility evidence agree", () => {
    expect(
      classifyResearchCategory({
        title: "Trading Card Soft Sleeves",
        evidence: ["Standard trading cards"],
      }),
    ).toEqual({ category: "card-protection" });
    expect(
      classifyResearchCategory({
        title: "Graded Card Slab Box",
        evidence: ["Graded card slabs"],
      }),
    ).toEqual({ category: "graded-storage" });
    expect(
      classifyResearchCategory({
        title: "9-Pocket Card Binder",
        evidence: ["Standard trading cards"],
      }),
    ).toEqual({ category: "binder-systems" });
    expect(
      classifyResearchCategory({
        title: "12-Pocket Exo-Tec Zip Binder",
        evidence: ["standard size gaming cards"],
      }),
    ).toEqual({ category: "binder-systems" });
    expect(
      classifyResearchCategory({
        title: "Comic Book Bags",
        evidence: ["Current age comics"],
      }),
    ).toEqual({ category: "comic-protection" });
    expect(
      classifyResearchCategory({
        title: "Coin Capsules",
        evidence: ["39 mm coins"],
      }),
    ).toEqual({ category: "coin-stamp-storage" });
    expect(
      classifyResearchCategory({
        title: "CARGO L12 Coin Case for Flips or QUADRUM",
        evidence: ["2x2 coin holders"],
      }),
    ).toEqual({ category: "coin-stamp-storage" });
    expect(
      classifyResearchCategory({
        title: "Graded Card Bumper PSA",
        evidence: ["Protects PSA graded card slabs"],
      }),
    ).toEqual({ category: "graded-storage" });
    expect(
      classifyResearchCategory({
        title: "4-Pocket Page for Graded PSA Slabs",
        evidence: ["Stores four PSA graded card slabs"],
      }),
    ).toEqual({ category: "graded-storage" });
    expect(
      classifyResearchCategory({
        title: "Medium Sized BGS Slabmags Case - Matte Black",
        evidence: ["BGS graded card slabs up to 11.5mm thickness"],
      }),
    ).toEqual({ category: "graded-storage" });
    expect(
      classifyResearchCategory({
        title: "Current Comic Book Mylar Bag",
        evidence: ["Archival protection for current comics"],
      }),
    ).toEqual({ category: "comic-protection" });
    expect(
      classifyResearchCategory({
        title: "Silver Age Size Comic Preservers (10ct)",
        evidence: ["Silver Age size comic books"],
      }),
    ).toEqual({ category: "comic-protection" });
    expect(
      classifyResearchCategory({
        title: "White Comic Dividers (25ct)",
        evidence: ["Fits most comic storage boxes"],
      }),
    ).toEqual({ category: "comic-protection" });
    expect(
      classifyResearchCategory({
        title: "Flexible Current and Silver Age Size Comic Pages (100ct)",
        evidence: ["Current and Silver Age comics"],
      }),
    ).toEqual({ category: "comic-protection" });
    expect(
      classifyResearchCategory({
        title: "Coin Boxes for Coin Capsules",
        evidence: ["Storage for coin capsules"],
      }),
    ).toEqual({ category: "coin-stamp-storage" });
    expect(
      classifyResearchCategory({
        title: "Basic Stamp Stockbook",
        evidence: ["Archival pages for stamps"],
      }),
    ).toEqual({ category: "coin-stamp-storage" });
  });

  it("rejects generic keywords, missing evidence, and ambiguous matches", () => {
    expect(
      classifyResearchCategory({
        title: "Storage Box Large",
        evidence: ["General household storage"],
      }),
    ).toEqual({ category: null, reason: "not-strongly-related" });
    expect(
      classifyResearchCategory({
        title: "Trading Card Soft Sleeves",
        evidence: ["Office documents"],
      }),
    ).toEqual({ category: null, reason: "not-strongly-related" });
    expect(
      classifyResearchCategory({
        title: "3-Ring Binder",
        evidence: ["Documents"],
      }),
    ).toEqual({ category: null, reason: "not-strongly-related" });
    expect(
      classifyResearchCategory({
        title: "Toploader Binder",
        evidence: ["Standard trading cards"],
      }),
    ).toEqual({ category: null, reason: "not-strongly-related" });
  });
});

describe("findProhibitedProductTerm", () => {
  it("allows reviewed magazine-size comic protection supplies", () => {
    expect(
      findProhibitedProductTerm([
        "Magazine Size Comic Bags (100ct)",
        "Magazine Size Resealable Comic Bags (100ct)",
        "Life Magazine Size Comic Boards (100ct)",
        "Magazine size comics",
      ]),
    ).toBeNull();
    expect(
      findProhibitedProductTerm([
        "Magazine Size Resealable Comic Bags (100ct)",
        "Magazine size magazines and comics",
      ]),
    ).toBeNull();
  });

  it.each([
    ["Booster Pack Holder"],
    ["Blind Box Surprise Sleeve"],
    ["Mystery Bundle of Sleeves"],
    ["Random Card Assortment"],
    ["Weekly Raffle Entry Case"],
    ["Live Break Display Case"],
    ["Sealed Pack Showcase Holder"],
    ["Licensed Art Card Binder"],
    ["Pokemon Card Sleeves"],
    ["Tablet Sleeve 10 inch"],
    ["Record Sleeves 33 RPM"],
    ["Photo Pages 4x6"],
    ["Deck Box 100+"],
    ["Playmat Tube"],
    ["Dice Case"],
    ["Team Hoodie"],
    ["Poster Toploader"],
    ["Magazine Bags"],
    ["Pok\u00e9mon Card Sleeves"],
    ["One Piece Card Binder"],
    ["Digimon Card Sleeves"],
    ["Dragon Ball Toploader"],
    ["Disney Card Binder"],
    ["Marvel Comic Bags"],
    ["Star Wars Card Sleeves"],
    ["Flesh and Blood Sleeves"],
    ["Weiss Schwarz Sleeves"],
    ["Funko Pop Protector"],
    ["Card Packs Display Case"],
  ])("flags %s as prohibited", (title) => {
    expect(findProhibitedProductTerm([title])).not.toBeNull();
  });

  it("does not flag accepted protection products", () => {
    expect(
      findProhibitedProductTerm([
        "Trading Card Soft Sleeves",
        "Standard trading cards",
        "100 sleeves",
      ]),
    ).toBeNull();
  });
});

describe("normalizeResearchProduct", () => {
  it("normalizes complete records into all five canonical categories", () => {
    const cases: Array<[Record<string, unknown>, ResearchProduct["category"]]> =
      [
        [makeRaw(), "card-protection"],
        [
          makeRaw({
            title: "Graded Card Slab Box",
            sku: "1-GCSB-25",
            specs: {
              Material: "Corrugated plastic",
              Dimensions: "14 x 8 x 4 in",
              Capacity: "25 slabs",
              Compatibility: "Graded card slabs",
            },
          }),
          "graded-storage",
        ],
        [
          makeRaw({
            title: "Slab Bumpers - PSA Card - Black",
            sku: "1-GSB-PSA-BLK",
            specs: {
              Material: "Flexible silicone",
              Dimensions: "5.5 x 3.25 x 0.25 in",
              Capacity: "6 bumpers",
              Compatibility: "Standard PSA slabs made after 2017",
            },
          }),
          "graded-storage",
        ],
        [
          makeRaw({
            title: "9-Pocket Card Binder",
            sku: "1-BND-9P",
            specs: {
              Material: "Polypropylene pages",
              Dimensions: "12 x 10.5 in",
              Capacity: "360 cards",
              Compatibility: "Standard trading cards",
            },
          }),
          "binder-systems",
        ],
        [
          makeRaw({
            title: "Comic Book Bags Current Age",
            sku: "1-CBB-100",
            specs: {
              Material: "Polyethylene",
              Dimensions: "7.125 x 10.5 in",
              Capacity: "100 bags",
              Compatibility: "Current age comics",
            },
          }),
          "comic-protection",
        ],
        [
          makeRaw({
            title: "Coin Capsules 39 mm",
            sku: "1-CC-39",
            specs: {
              Material: "Acrylic",
              Dimensions: "39 mm",
              Capacity: "10 capsules",
              Compatibility: "39 mm coins",
            },
          }),
          "coin-stamp-storage",
        ],
        [
          makeRaw({
            title: "NOBILE Box for Certified Coin Slabs",
            sku: "LH-NOBILE-SLAB",
            specs: {
              Material: "Leatherette",
              Dimensions: "7 x 5 x 2 in",
              Capacity: "4 slabs",
              Compatibility: "Certified coin slabs",
            },
          }),
          "coin-stamp-storage",
        ],
        [
          makeRaw({
            title: "RETRO Stamp Box",
            sku: "LH-RETRO-STAMP",
            specs: {
              Material: "Cardboard",
              Dimensions: "14 x 10 x 4 in",
              Capacity: "10 stockbooks",
              Compatibility: "Stamps",
            },
          }),
          "coin-stamp-storage",
        ],
      ];

    for (const [raw, category] of cases) {
      const product = acceptedProduct(raw);
      expect(product.category).toBe(category);
      expect(researchProductSchema.parse(product)).toEqual(product);
    }
  });

  it("keeps pending-media records unpublishable with a concrete reason", () => {
    const product = acceptedProduct(makeRaw());
    expect(product.publishable).toBe(false);
    expect(product.rejectionReasons).toEqual(["media-rights-pending"]);
    expect(product.materials).toEqual(["Polypropylene"]);
    expect(product.dimensionsText).toBe("2.625 x 3.625 in");
    expect(product.capacity).toBe("100 sleeves");
    expect(product.compatibility).toEqual(["Standard trading cards"]);
  });

  it("marks records publishable only with approved media rights evidence", () => {
    const approved = acceptedProduct(
      makeRaw(),
      makeSource({
        mediaRights: {
          status: "approved",
          evidence: "Written permission email 2026-07-01",
        },
      }),
    );
    expect(approved.publishable).toBe(true);
    expect(approved.rejectionReasons).toEqual([]);

    const denied = acceptedProduct(
      makeRaw(),
      makeSource({ mediaRights: { status: "denied" } }),
    );
    expect(denied.publishable).toBe(false);
    expect(denied.rejectionReasons).toEqual(["media-rights-denied"]);
  });

  it("rejects actual collectibles and unrelated products as not strongly related", () => {
    for (const title of [
      "Vintage Trading Card Lot",
      "Silver Age Comic Issue 12",
      "Morgan Silver Dollar Coin",
      "Rare Stamp Collection",
      "Storage Box Large",
      "3-Ring Binder",
    ]) {
      expect(rejectionReasons(makeRaw({ title }))).toContain(
        "not-strongly-related",
      );
    }
  });

  it("rejects prohibited products before category matching", () => {
    for (const title of [
      "Booster Pack Holder",
      "Blind Box Card Sleeves",
      "Mystery Sleeve Bundle",
      "Random Card Sleeves",
      "Card Break Raffle Case",
      "Licensed Art Card Binder",
      "Pokemon Card Sleeves",
      "Tablet Sleeve",
      "Record Sleeves",
      "Photo Pages",
      "Deck Box",
      "Playmat Tube",
      "Dice Case",
      "Team Hoodie",
      "Poster Toploader",
      "Magazine Bags",
    ]) {
      const reasons = rejectionReasons(makeRaw({ title }));
      expect(
        reasons.some((reason) => reason.startsWith("prohibited-term-")),
        `${title}: ${reasons.join(", ")}`,
      ).toBe(true);
    }
  });

  it("rejects accent-obfuscated franchise titles with a concrete reason", () => {
    expect(
      rejectionReasons(makeRaw({ title: "Pok\u00e9mon Card Sleeves" })),
    ).toContain("prohibited-term-pokemon");
  });

  it("rejects pack-holder products via compatibility evidence", () => {
    const reasons = rejectionReasons(
      makeRaw({
        title: "Magnetic Holder",
        specs: {
          ...makeRaw().specs,
          Compatibility: "Fits packs of trading cards",
        },
      }),
    );
    expect(
      reasons.some((reason) => reason.startsWith("prohibited-compatibility-")),
      reasons.join(", "),
    ).toBe(true);
    expect(
      rejectionReasons(
        makeRaw({ title: "Magnetic Holder for Trading Card Packs" }),
      ).some((reason) => reason.startsWith("prohibited-term-")),
    ).toBe(true);
  });

  it("rejects prohibited terms hidden in specs and variants", () => {
    expect(
      rejectionReasons(
        makeRaw({
          specs: { ...makeRaw().specs, Finish: "Booster themed" },
        }),
      ).some((reason) => reason.startsWith("prohibited-term-")),
    ).toBe(true);
    expect(
      rejectionReasons(
        makeRaw({
          variants: [
            {
              sku: "1-SSLV-100-P",
              title: "Pokemon edition",
              options: { Color: "Red" },
            },
          ],
        }),
      ).some((reason) => reason.startsWith("prohibited-term-")),
    ).toBe(true);
  });

  it("rejects records missing critical factual specifications", () => {
    const base = makeRaw().specs as Record<string, string>;
    const without = (key: string) => {
      const specs = { ...base };
      delete specs[key];
      return specs;
    };

    expect(rejectionReasons(makeRaw({ specs: without("Material") }))).toContain(
      "missing-material",
    );
    expect(
      rejectionReasons(makeRaw({ specs: without("Dimensions") })),
    ).toContain("missing-dimensions");
    expect(rejectionReasons(makeRaw({ specs: without("Capacity") }))).toContain(
      "missing-capacity",
    );
    expect(rejectionReasons(makeRaw({ price: null }))).toContain(
      "missing-usd-price",
    );
    expect(
      rejectionReasons(makeRaw({ price: { amount: 0, currency: "USD" } })),
    ).toContain("invalid-price");
  });

  it("composes dimensions from verified width and height without guessing", () => {
    const specs = { ...(makeRaw().specs as Record<string, string>) };
    delete specs.Dimensions;
    const product = acceptedProduct(
      makeRaw({
        specs: { ...specs, Width: "2.625 in", Height: "3.625 in" },
      }),
    );
    expect(product.dimensionsText).toBe("2.625 in × 3.625 in");
  });

  it("rejects schema-invalid raw records instead of guessing", () => {
    expect(rejectionReasons(makeRaw({ sku: "   " }))).toContain(
      "invalid-raw-record",
    );
    expect(
      rejectionReasons(
        makeRaw({
          specs: { ...makeRaw().specs, Material: "Unknown" },
        }),
      ),
    ).toContain("invalid-raw-record");
    expect(
      rejectionReasons(makeRaw({ price: { amount: 299, currency: "EUR" } })),
    ).toContain("invalid-raw-record");
  });

  it("fails closed on source and URL boundary violations", () => {
    expect(() =>
      normalizeResearchProduct(makeRaw(), makeSource({ id: "ultra-pro" })),
    ).toThrow(/source registry mismatch/i);
    expect(
      rejectionReasons(makeRaw(), makeSource({ enabled: false })),
    ).toContain("source-disabled");
    expect(
      rejectionReasons(
        makeRaw({ sourceUrl: "https://evil.example.com/products/sleeves" }),
      ),
    ).toContain("cross-origin-source-url");
    expect(
      rejectionReasons(
        makeRaw({
          sourceUrl: "https://www.bcwsupplies.com/products/pokemon-sleeves",
        }),
      ),
    ).toContain("prohibited-source-path");
  });
});

describe("deduplicateResearchProducts", () => {
  const manufacturer = makeSource();
  const brandSource = makeSource({
    id: "ultra-pro",
    origin: "https://ultrapro.com",
    kind: "brand",
    robotsUrl: "https://ultrapro.com/robots.txt",
    sitemapUrls: ["https://ultrapro.com/sitemap.xml"],
  });
  const distributor = makeSource({
    id: "topps-supplies",
    origin: "https://www.topps.com",
    kind: "authorized-distributor",
    trustTier: "secondary",
    robotsUrl: "https://www.topps.com/robots.txt",
    sitemapUrls: ["https://www.topps.com/sitemap.xml"],
  });
  const sources = [manufacturer, brandSource, distributor];

  const manufacturerRecord = acceptedProduct(makeRaw(), manufacturer);
  const distributorRecord = acceptedProduct(
    makeRaw({
      sourceId: "topps-supplies",
      sourceUrl: "https://www.topps.com/products/bcw-card-sleeves",
      sku: "1 sslv 100",
      price: { amount: 349, currency: "USD" },
      fetchedAt: "2026-07-15T09:00:00.000Z",
    }),
    distributor,
  );

  it("prefers manufacturer facts over a distributor duplicate without merging", () => {
    const result = deduplicateResearchProducts(
      [distributorRecord, manufacturerRecord],
      sources,
    );
    expect(result).toEqual([manufacturerRecord]);
    expect(result[0]?.price).toEqual({ amount: 299, currency: "USD" });
  });

  it("prefers the most recently fetched record within the same source kind", () => {
    const older = manufacturerRecord;
    const newer = acceptedProduct(
      makeRaw({
        sourceUrl: "https://www.bcwsupplies.com/products/card-sleeves-restock",
        fetchedAt: "2026-07-15T10:00:00.000Z",
      }),
      manufacturer,
    );
    expect(deduplicateResearchProducts([older, newer], sources)).toEqual([
      newer,
    ]);
  });

  it("collapses canonical source URL and exact brand+title duplicates", () => {
    const canonicalA = acceptedProduct(
      makeRaw({ sku: "1-SSLV-100-A" }),
      manufacturer,
    );
    const canonicalB = acceptedProduct(
      makeRaw({
        sku: "1-SSLV-100-B",
        sourceUrl:
          "https://www.bcwsupplies.com/products/card-sleeves-standard/",
        fetchedAt: "2026-07-15T10:00:00.000Z",
      }),
      manufacturer,
    );
    expect(
      deduplicateResearchProducts([canonicalA, canonicalB], sources),
    ).toEqual([canonicalB]);

    const titleA = acceptedProduct(makeRaw({ sku: "1-SSLV-A" }), manufacturer);
    const titleB = acceptedProduct(
      makeRaw({
        sku: "1-SSLV-B",
        sourceUrl: "https://www.bcwsupplies.com/products/card-sleeves-alt",
        fetchedAt: "2026-07-15T10:00:00.000Z",
      }),
      manufacturer,
    );
    expect(deduplicateResearchProducts([titleA, titleB], sources)).toEqual([
      titleB,
    ]);
  });

  it("keeps distinct products and sorts deterministically", () => {
    const sleeve = manufacturerRecord;
    const slabBox = acceptedProduct(
      makeRaw({
        title: "Graded Card Slab Box",
        sku: "1-GCSB-25",
        sourceUrl: "https://www.bcwsupplies.com/products/graded-slab-box",
        specs: {
          Material: "Corrugated plastic",
          Dimensions: "14 x 8 x 4 in",
          Capacity: "25 slabs",
          Compatibility: "Graded card slabs",
        },
      }),
      manufacturer,
    );
    const result = deduplicateResearchProducts([sleeve, slabBox], sources);
    expect(result.map((product) => product.category)).toEqual([
      "card-protection",
      "graded-storage",
    ]);
  });

  it("throws for records whose source is not registered", () => {
    expect(() =>
      deduplicateResearchProducts([manufacturerRecord], [brandSource]),
    ).toThrow(/unknown source/i);
  });
});
