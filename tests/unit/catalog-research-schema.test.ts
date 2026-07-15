import {
  rawDiscoveredProductSchema,
  researchProductSchema,
  sourceRegistrySchema,
} from "@/src/catalog/research-schema";
import sourceRegistry from "@/data/catalog/source-registry.json";

function makeSource(overrides: Record<string, unknown> = {}) {
  return {
    id: "bcw",
    origin: "https://www.bcwsupplies.com",
    kind: "manufacturer",
    trustTier: "primary",
    robotsUrl: "https://www.bcwsupplies.com/robots.txt",
    sitemapUrls: ["https://www.bcwsupplies.com/sitemap.xml"],
    productPathPatterns: ["^/products/(?:card-sleeves|toploaders)/"],
    crawlDelayMs: 2_000,
    mediaRights: { status: "pending" },
    enabled: false,
    ...overrides,
  };
}

function makeRawProduct(overrides: Record<string, unknown> = {}) {
  return {
    sourceId: "bcw",
    sourceUrl: "https://www.bcwsupplies.com/products/card-sleeves/1",
    brand: "BCW",
    title: "Standard Card Sleeves",
    sku: "1-SSLV",
    price: { amount: 299, currency: "USD" },
    availability: "in-stock",
    description: "Factual product description.",
    specs: { Material: "Polypropylene", Size: "2.5 x 3.5 inches" },
    variants: [
      {
        sku: "1-SSLV-100",
        title: "Pack of 100",
        options: { Pack: "100" },
      },
    ],
    remoteMedia: [
      {
        url: "https://www.bcwsupplies.com/media/1-sslv.webp",
        width: 1600,
        height: 1600,
      },
    ],
    fetchedAt: "2026-07-15T04:00:00.000Z",
    ...overrides,
  };
}

describe("sourceRegistrySchema", () => {
  it("rejects a source without explicit media rights status", () => {
    const result = sourceRegistrySchema.safeParse([
      { id: "bad", origin: "https://example.com" },
    ]);

    expect(result.success).toBe(false);
  });

  it.each([
    "http://example.com",
    "ftp://example.com",
    "https://example.com/products",
    "https://example.com/?page=1",
    "https://user:secret@example.com",
  ])("rejects a non-canonical HTTPS origin %s", (origin) => {
    expect(sourceRegistrySchema.safeParse([makeSource({ origin })]).success).toBe(
      false,
    );
  });

  it.each(["BCW", "bcw_supplies", "-bcw", "bcw-", "bcw--supplies", ""])(
    "rejects invalid source id %j",
    (id) => {
      expect(sourceRegistrySchema.safeParse([makeSource({ id })]).success).toBe(
        false,
      );
    },
  );

  it("rejects crawl delays below two seconds", () => {
    expect(
      sourceRegistrySchema.safeParse([makeSource({ crawlDelayMs: 1_999 })])
        .success,
    ).toBe(false);
  });

  it("rejects approved media without commercial-use evidence", () => {
    expect(
      sourceRegistrySchema.safeParse([
        makeSource({ mediaRights: { status: "approved" } }),
      ]).success,
    ).toBe(false);
  });

  it("rejects pending media with fabricated evidence", () => {
    expect(
      sourceRegistrySchema.safeParse([
        makeSource({
          mediaRights: {
            status: "pending",
            evidence: "Unverified assumption about image reuse",
          },
        }),
      ]).success,
    ).toBe(false);
  });

  it.each([
    ["id", [makeSource(), makeSource({ origin: "https://second.example" })]],
    ["origin", [makeSource(), makeSource({ id: "second" })]],
  ])("rejects duplicate source %s values", (_field, sources) => {
    expect(sourceRegistrySchema.safeParse(sources).success).toBe(false);
  });

  it.each([
    {
      robotsUrl: "https://other.example/robots.txt",
    },
    {
      sitemapUrls: ["https://other.example/sitemap.xml"],
    },
  ])("rejects cross-origin crawl metadata %#", (overrides) => {
    expect(
      sourceRegistrySchema.safeParse([makeSource(overrides)]).success,
    ).toBe(false);
  });

  it.each([
    "products/holder",
    "^/cart/",
    "^/checkout/",
    "^/account/",
    "^/search/",
    "^/reviews/",
    "^/customer-photos/",
    "[invalid",
  ])("rejects unsafe product path pattern %s", (productPathPattern) => {
    expect(
      sourceRegistrySchema.safeParse([
        makeSource({ productPathPatterns: [productPathPattern] }),
      ]).success,
    ).toBe(false);
  });

  it("accepts only the seven reviewed official catalog sources", () => {
    const parsedRegistry = sourceRegistrySchema.parse(sourceRegistry);

    expect(parsedRegistry.map((source) => source.id)).toEqual([
      "bcw",
      "ultra-pro",
      "lighthouse",
      "vault-x",
      "gamegenic",
      "cardboard-gold",
      "topps-supplies",
    ]);
    expect(parsedRegistry.map((source) => source.origin)).toEqual([
      "https://www.bcwsupplies.com",
      "https://ultrapro.com",
      "https://www.lighthouse.us",
      "https://us.vaultx.com",
      "https://www.gamegenic.com",
      "https://www.cardboardgold.com",
      "https://www.topps.com",
    ]);
    expect(
      parsedRegistry.every(
        (source) =>
          source.mediaRights.status === "pending" &&
          !("evidence" in source.mediaRights),
      ),
    ).toBe(true);
  });

  it("enables only sources whose direct robots and sitemap preflight passed", () => {
    const parsedRegistry = sourceRegistrySchema.parse(sourceRegistry);

    expect(
      parsedRegistry
        .filter((source) => source.enabled)
        .map((source) => source.id),
    ).toEqual([
      "bcw",
      "ultra-pro",
      "lighthouse",
      "vault-x",
      "gamegenic",
      "cardboard-gold",
    ]);
  });

  it.each([
    ["bcw", "/magnetic-card-holder-35-pt"],
    ["ultra-pro", "/products/35pt-uv-one-touch-magnetic-holder"],
    ["lighthouse", "/coin-capsules-for-one-euro-coin-set.html"],
    ["vault-x", "/products/rigid-toploaders-35pt"],
    ["gamegenic", "/product/zip-up-ring-binder-slim/"],
    ["cardboard-gold", "/card-saver-1.html"],
    ["topps-supplies", "/products/soft-sleeve-top-loader-combo-pack-100-count"],
  ])("uses a reviewed narrow product pattern for %s", (sourceId, path) => {
    const parsedRegistry = sourceRegistrySchema.parse(sourceRegistry);
    const source = parsedRegistry.find((entry) => entry.id === sourceId);

    expect(source).toBeDefined();
    expect(
      source?.productPathPatterns.some((pattern) =>
        new RegExp(pattern).test(path),
      ),
    ).toBe(true);
  });

  it("excludes transactional and user-generated routes from every source", () => {
    const parsedRegistry = sourceRegistrySchema.parse(sourceRegistry);
    const prohibitedPaths = [
      "/checkout/",
      "/cart/",
      "/account/",
      "/search/",
      "/reviews/",
      "/customer-photos/",
      "/products/example/reviews",
    ];

    for (const source of parsedRegistry) {
      for (const pattern of source.productPathPatterns) {
        const productPattern = new RegExp(pattern);

        for (const path of prohibitedPaths) {
          expect(productPattern.test(path), `${source.id}: ${path}`).toBe(false);
        }
      }
    }
  });
});

describe("rawDiscoveredProductSchema", () => {
  it.each(["", "   ", "unknown", "n/a", "not available", "tbd", "pending"])(
    "rejects unknown SKU value %j",
    (sku) => {
      expect(
        rawDiscoveredProductSchema.safeParse(makeRawProduct({ sku })).success,
      ).toBe(false);
    },
  );

  it.each([
    {},
    { Material: "" },
    { Material: "unknown" },
    { "": "Polypropylene" },
  ])("rejects empty or unknown factual specs %#", (specs) => {
    expect(
      rawDiscoveredProductSchema.safeParse(makeRawProduct({ specs })).success,
    ).toBe(false);
  });

  it("rejects a non-USD price", () => {
    expect(
      rawDiscoveredProductSchema.safeParse(
        makeRawProduct({ price: { amount: 299, currency: "EUR" } }),
      ).success,
    ).toBe(false);
  });

  it.each([
    [{ url: "http://example.com/image.webp", width: 1600, height: 1600 }],
    [{ url: "not-a-url", width: 1600, height: 1600 }],
    [{ url: "https://example.com/image.webp", width: 0, height: 1600 }],
    [{ url: "https://example.com/image.webp", width: 1600.5, height: 1600 }],
    [{ url: "https://example.com/image.webp", width: 1600, height: -1 }],
    [{ url: "https://example.com/image.webp", width: null, height: 1600 }],
  ])("rejects malformed remote media %#", (remoteMedia) => {
    expect(
      rawDiscoveredProductSchema.safeParse(makeRawProduct({ remoteMedia }))
        .success,
    ).toBe(false);
  });
});

describe("researchProductSchema", () => {
  it.each([
    ["materials", ["unknown"]],
    ["dimensionsText", "tbd"],
    ["capacity", "unspecified"],
    ["compatibility", ["n/a"]],
  ])("rejects unknown normalized %s", (field, value) => {
    const researchProduct = {
      ...makeRawProduct(),
      category: "card-protection",
      materials: ["Polypropylene"],
      dimensionsText: "2.5 x 3.5 inches",
      capacity: "100 cards",
      compatibility: ["Standard trading cards"],
      publishable: false,
      rejectionReasons: ["media-rights-pending"],
      [field]: value,
    };

    expect(researchProductSchema.safeParse(researchProduct).success).toBe(false);
  });
});
