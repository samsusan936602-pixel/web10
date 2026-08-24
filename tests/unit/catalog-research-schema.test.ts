import { readFileSync } from "node:fs";

import {
  isDeniedProductPath,
  isProhibitedCatalogCandidatePath,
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
    productPathPatterns: ["^/products/(?:card-sleeves|toploaders)/$"],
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

const enabledSourceAdversarialPathBuilders = [
  {
    sourceId: "bcw",
    makePath: (term: string) => `/magnetic-card-holder-${term}-case`,
  },
  {
    sourceId: "ultra-pro",
    makePath: (term: string) => `/products/${term}-card-holder-case`,
  },
  {
    sourceId: "lighthouse",
    makePath: (term: string) => `/${term}-coin-holders-case.html`,
  },
  {
    sourceId: "vault-x",
    makePath: (term: string) => `/products/${term}-pocket-binder`,
  },
  {
    sourceId: "gamegenic",
    makePath: (term: string) => `/product/${term}-card-holder/`,
  },
  {
    sourceId: "cardboard-gold",
    makePath: (term: string) => `/toploader-3x4-${term}-case.html`,
  },
  {
    sourceId: "slabmags",
    makePath: (term: string) =>
      `/products/medium-sized-bgs-slabmags-${term}`,
  },
] as const;

const prohibitedFirstStageTerms = [
  "phone",
  "tablet",
  "photo",
  "record",
  "poster",
  "magazine",
  "generic-storage",
  "apparel",
  "playmat",
  "dice",
  "deck-box",
  "random",
  "mystery",
  "booster",
  "sealed-pack",
  "pack-holder",
  "licensed",
  "pokemon",
  "magic",
  "yu-gi-oh",
  "lorcana",
  "actual-collectible",
  "actual-card",
  "actual-comic",
  "actual-coin",
  "actual-stamp",
] as const;

const enabledSourceAdversarialPaths =
  enabledSourceAdversarialPathBuilders.flatMap(({ sourceId, makePath }) =>
    prohibitedFirstStageTerms.map(
      (term) => [sourceId, makePath(term)] as const,
    ),
  );

const deniedRouteTokens = [
  "cart",
  "checkout",
  "account",
  "recommendations",
  "reviews",
  "customer-photos",
  "admin",
  "cdn",
] as const;

const deniedRouteSuffixes = [
  "-action",
  "_action",
  "~action",
  ".action",
  ";action",
  "2",
  "v2",
  "add",
  "success",
  "settings",
  "panel",
  "shop",
  "files",
] as const;

const generatedDeniedRoutePaths = deniedRouteTokens.flatMap((token) =>
  deniedRouteSuffixes.map((suffix) => `/${token}${suffix}`),
);

const reviewerDeniedRoutePaths = [
  "/cart-add",
  "/checkout_success",
  "/account~settings",
  "/recommendations-v2",
  "/reviews_v2",
  "/customer-photos-v2",
  "/admin-panel",
  "/cdn-shop/files",
] as const;

const allDeniedStructuralRouteTokens = [
  "account",
  "accounts",
  "admin",
  "ajax",
  "api",
  "assets",
  "basket",
  "cart",
  "cdn",
  "cdn-cgi",
  "checkout",
  "customer",
  "customer-photos",
  "customers",
  "graphql",
  "login",
  "logout",
  "orders",
  "recommendation",
  "recommendations",
  "recommended",
  "register",
  "review",
  "reviews",
  "search",
  "static",
  "ugc",
  "user-content",
  "wishlist",
  "wp-json",
  "_next",
] as const;

const unseenCollapsedRouteSuffixes = [
  "clear",
  "remove",
  "complete",
  "profile",
  "login",
  "assets",
  "feed",
  "list",
  "results",
  "futureaction",
] as const;

const fourthReviewerDeniedRoutePaths = [
  "/cartclear",
  "/cartremove",
  "/checkoutcomplete",
  "/accountprofile",
  "/adminlogin",
  "/cdnassets",
  "/recommendationsfeed",
  "/reviewslist",
  "/searchresults",
  "/en-us/CARTCLEAR",
] as const;

const generatedUnseenDeniedRoutePaths = allDeniedStructuralRouteTokens.flatMap(
  (token) =>
    unseenCollapsedRouteSuffixes.flatMap((suffix) => [
      `/${token}${suffix}`,
      `/en-us/${token.toUpperCase()}${suffix.toUpperCase()}`,
    ]),
);

const reviewerProhibitedMutations = [
  "phonecase",
  "tabletcase",
  "photoalbum",
  "recordholder",
  "posterframe",
  "magazinecase",
  "genericstorage",
  "appareltee",
  "playmatcase",
  "dicecase",
  "deckbox",
  "randomized",
  "mysterybox",
  "boosterpack",
  "sealedpack",
  "packholder",
  "licensedart",
  "poke-mon",
  "mag-ic",
  "yu-gi-ohcards",
  "lorcanaset",
  "actualcards",
  "with-coins",
] as const;

const fourthReviewerProhibitedMutations = [
  "genericstorage",
  "storagegeneric",
  "packholder",
  "holderpack",
  "sealedpack",
  "packsealed",
  "deckbox",
  "boxdeck",
  "cardsincluded",
  "includedcards",
  "coinsincluded",
  "includedcoins",
  "comicsincluded",
  "includedcomics",
  "stampsincluded",
  "includedstamps",
  "cardswith",
  "withcards",
  "coinswith",
  "withcoins",
] as const;

const fifthReviewerAccompanimentMutations = [
  "cards-bundled",
  "bundled-cards",
  "includes-cards",
  "contains-cards",
  "preloaded-cards",
  "cards-inside",
  "coins-bundled",
] as const;

const sixthReviewerAccompanimentMutations = [
  "bundle-of-cards",
  "includes-a-card",
  "with-a-free-card",
  "contains-real-cards",
  "coins-supplied",
  "cards-loaded",
] as const;

const seventhReviewerQuantityAccompanimentMutations = [
  "bundle-of-2-cards",
  "includes-one-card",
  "with-2-free-cards",
  "contains-three-cards",
] as const;

const fifthReviewerDeniedRoutePaths = [
  "/cartarchive",
  "/checkoutresume",
  "/accountsecurity",
  "/adminpermissions",
  "/cdnimages",
  "/recommendationsnext",
  "/reviewsmoderate",
  "/en-us/CARTARCHIVE",
  "/products/%63art",
] as const;

const enabledSourceReviewerMutationPathBuilders = [
  {
    sourceId: "bcw",
    makePath: (mutation: string) => `/thick-card-sleeves-${mutation}`,
    makeLeadingPath: (mutation: string) => `/${mutation}-thick-card-sleeves`,
  },
  {
    sourceId: "ultra-pro",
    makePath: (mutation: string) =>
      `/products/soft-trading-card-sleeves-${mutation}`,
    makeLeadingPath: (mutation: string) =>
      `/products/${mutation}-soft-trading-card-sleeves`,
  },
  {
    sourceId: "lighthouse",
    makePath: (mutation: string) => `/coin-albums-${mutation}.html`,
    makeLeadingPath: (mutation: string) =>
      `/${mutation}-coin-albums-standard.html`,
  },
  {
    sourceId: "vault-x",
    makePath: (mutation: string) => `/products/4-pocket-binder-${mutation}`,
    makeLeadingPath: (mutation: string) =>
      `/products/${mutation}-4-pocket-binder`,
  },
  {
    sourceId: "gamegenic",
    makePath: (mutation: string) => `/product/zip-up-ring-binder-${mutation}/`,
    makeLeadingPath: (mutation: string) =>
      `/product/${mutation}-zip-up-ring-binder-slim/`,
  },
  {
    sourceId: "cardboard-gold",
    makePath: (mutation: string) =>
      `/toploader-3x4-for-standard-size-cards-${mutation}.html`,
    makeLeadingPath: (mutation: string) =>
      `/${mutation}-toploader-3x4-for-standard-size-cards-standard.html`,
  },
] as const;

function catalogMutationVariants(mutation: string) {
  const delimiterIndex = Math.max(1, Math.floor(mutation.length / 2));
  const delimiterMutation = `${mutation.slice(0, delimiterIndex)}_${mutation.slice(delimiterIndex)}`;

  return [mutation, mutation.toUpperCase(), delimiterMutation] as const;
}

const enabledSourceReviewerMutationPaths =
  enabledSourceReviewerMutationPathBuilders.flatMap(
    ({ sourceId, makePath, makeLeadingPath }) =>
      reviewerProhibitedMutations.flatMap((mutation) =>
        catalogMutationVariants(mutation).flatMap((variant) => [
          [sourceId, makePath(variant)] as const,
          [sourceId, makeLeadingPath(variant)] as const,
        ]),
      ),
  );

const enabledSourceFourthReviewerMutationPaths =
  enabledSourceReviewerMutationPathBuilders.flatMap(({ sourceId, makePath }) =>
    fourthReviewerProhibitedMutations.map(
      (mutation) => [sourceId, makePath(mutation)] as const,
    ),
  );

const enabledSourceFifthReviewerMutationPaths =
  enabledSourceReviewerMutationPathBuilders.flatMap(({ sourceId, makePath }) =>
    fifthReviewerAccompanimentMutations.map(
      (mutation) => [sourceId, makePath(mutation)] as const,
    ),
  );

const enabledSourceSixthReviewerMutationPaths =
  enabledSourceReviewerMutationPathBuilders.flatMap(({ sourceId, makePath }) =>
    sixthReviewerAccompanimentMutations.map(
      (mutation) => [sourceId, makePath(mutation)] as const,
    ),
  );

const enabledSourceSeventhReviewerMutationPaths =
  enabledSourceReviewerMutationPathBuilders.flatMap(({ sourceId, makePath }) =>
    seventhReviewerQuantityAccompanimentMutations.map(
      (mutation) => [sourceId, makePath(mutation)] as const,
    ),
  );

const fourthReviewerConcreteIncludedPaths = [
  ["bcw", "/thick-card-sleeves-cards-included"],
  ["ultra-pro", "/products/soft-trading-card-sleeves-cards-included"],
  ["lighthouse", "/coin-albums-coins-included.html"],
  ["vault-x", "/products/4-pocket-binder-cards-included"],
  ["gamegenic", "/product/zip-up-ring-binder-cards-included/"],
  [
    "cardboard-gold",
    "/toploader-3x4-for-standard-size-cards-cards-included.html",
  ],
] as const;

function exactPathPattern(path: string) {
  return `^${path.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&")}$`;
}

function sourcePatternMatches(sourceId: string, path: string) {
  const source = sourceRegistrySchema
    .parse(sourceRegistry)
    .find((entry) => entry.id === sourceId);

  expect(source).toBeDefined();
  return source?.productPathPatterns.some((pattern) =>
    new RegExp(pattern).test(path),
  );
}

describe("sourceRegistrySchema", () => {
  it("is native JSON.parse compatible without a UTF-8 BOM", () => {
    const rawRegistry = readFileSync(
      "data/catalog/source-registry.json",
      "utf8",
    );

    expect(rawRegistry.charCodeAt(0)).not.toBe(0xfeff);
    expect(() => JSON.parse(rawRegistry)).not.toThrow();
  });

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
    expect(
      sourceRegistrySchema.safeParse([makeSource({ origin })]).success,
    ).toBe(false);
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

  it("rejects canonically equivalent duplicate sitemap URLs", () => {
    expect(
      sourceRegistrySchema.safeParse([
        makeSource({
          sitemapUrls: [
            "https://www.bcwsupplies.com/sitemap.xml",
            "https://WWW.BCWSUPPLIES.COM:443/catalog/../sitemap.xml",
          ],
        }),
      ]).success,
    ).toBe(false);
  });

  it.each([
    [
      "unreserved encoding",
      "https://www.bcwsupplies.com/sitemap.xml",
      "https://www.bcwsupplies.com/%73itemap.xml",
    ],
    [
      "remaining percent hex case",
      "https://www.bcwsupplies.com/maps/%2Froot.xml",
      "https://www.bcwsupplies.com/maps/%2froot.xml",
    ],
  ])(
    "rejects duplicate sitemap URLs after %s normalization",
    (_label, a, b) => {
      expect(
        sourceRegistrySchema.safeParse([makeSource({ sitemapUrls: [a, b] })])
          .success,
      ).toBe(false);
    },
  );

  it.each([
    "^/products/",
    "^/products/.*",
    "^/products/.*\\$",
    "^/products/holder$|/unanchored$",
  ])(
    "rejects product path pattern without a real end anchor %s",
    (productPathPattern) => {
      expect(
        sourceRegistrySchema.safeParse([
          makeSource({ productPathPatterns: [productPathPattern] }),
        ]).success,
      ).toBe(false);
    },
  );

  it.each([
    "^/en/cart/add$",
    "^/recommendations/products$",
    "^/api/catalog/products$",
    "^/cdn/shop/files/product.webp$",
    "^/cart\\.js$",
    "^/checkout\\.php$",
    "^/account;foo$",
    "^/products/%2563art$",
  ])("rejects a pattern that accepts denied path %s", (productPathPattern) => {
    expect(
      sourceRegistrySchema.safeParse([
        makeSource({ productPathPatterns: [productPathPattern] }),
      ]).success,
    ).toBe(false);
  });

  it.each([...reviewerDeniedRoutePaths, ...generatedDeniedRoutePaths])(
    "rejects a pattern authorizing structural route mutation %s",
    (path) => {
      expect(
        sourceRegistrySchema.safeParse([
          makeSource({ productPathPatterns: [exactPathPattern(path)] }),
        ]).success,
      ).toBe(false);
    },
  );

  it.each([
    ...fourthReviewerDeniedRoutePaths,
    ...generatedUnseenDeniedRoutePaths,
    ...fifthReviewerDeniedRoutePaths,
  ])("rejects a pattern authorizing unseen route prefix %s", (path) => {
    expect(
      sourceRegistrySchema.safeParse([
        makeSource({ productPathPatterns: [exactPathPattern(path)] }),
      ]).success,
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

  it("accepts only the eight reviewed official catalog sources", () => {
    const parsedRegistry = sourceRegistrySchema.parse(sourceRegistry);

    expect(parsedRegistry.map((source) => source.id)).toEqual([
      "bcw",
      "ultra-pro",
      "lighthouse",
      "vault-x",
      "gamegenic",
      "cardboard-gold",
      "slabmags",
      "topps-supplies",
    ]);
    expect(parsedRegistry.map((source) => source.origin)).toEqual([
      "https://www.bcwsupplies.com",
      "https://ultrapro.com",
      "https://www.lighthouse.us",
      "https://us.vaultx.com",
      "https://www.gamegenic.com",
      "https://www.cardboardgold.com",
      "https://slabmags.com",
      "https://www.topps.com",
    ]);
    expect(
      parsedRegistry
        .filter((source) => source.enabled)
        .every(
          (source) =>
            source.mediaRights.status === "approved" &&
            source.mediaRights.evidence === "Manual review approved",
        ),
    ).toBe(true);
    expect(
      parsedRegistry.find((source) => source.id === "topps-supplies")
        ?.mediaRights,
    ).toEqual({ status: "pending" });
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
      "slabmags",
    ]);
  });

  it.each([
    ["bcw", "/magnetic-card-holder-35-pt"],
    ["ultra-pro", "/products/35pt-uv-one-touch-magnetic-holder"],
    ["lighthouse", "/coin-capsules-for-one-euro-coin-set.html"],
    ["vault-x", "/products/rigid-toploaders-35pt"],
    ["gamegenic", "/product/zip-up-ring-binder-slim/"],
    ["cardboard-gold", "/card-saver-1.html"],
    ["slabmags", "/products/medium-sized-bgs-slabmags-black"],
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
          expect(productPattern.test(path), `${source.id}: ${path}`).toBe(
            false,
          );
        }
      }
    }
  });

  it.each([
    "/cart",
    "/cart/add",
    "/en/cart/add",
    "/shop/checkout/payment",
    "/account",
    "/customers/login",
    "/en-us/account/orders",
    "/search",
    "/products/holder/reviews",
    "/fr/products/holder/customer-photos",
    "/recommendations/products",
    "/products/holder/recommendations/more",
    "/api/catalog/products",
    "/admin/products",
    "/cdn/shop/files/product.webp",
    "/cdn-cgi/image/product.webp",
    "/_next/static/chunk.js",
    "/wp-json/wp/v2/products",
    "/graphql",
    "",
    "products/holder",
    "/products//holder",
    "/products/../admin",
    "/products/./holder",
    "/products/%2e%2e/admin",
    "/products/%2fadmin",
    "/products\\holder",
    "/products/%5cholder",
    "/products/%00holder",
    "/cart.js",
    "/checkout.php",
    "/account;foo",
    "/en/cart.json",
    "/products/%2563art",
    "/products/%252563art",
    "/products/%2572ecommendations",
    "/products/%zz",
    "/products/holder?variant=1",
    "/products/holder#reviews",
  ])("centrally denies unsafe product path %j", (path) => {
    expect(isDeniedProductPath(path)).toBe(true);
  });

  it.each([...reviewerDeniedRoutePaths, ...generatedDeniedRoutePaths])(
    "centrally denies structural route mutation %s",
    (path) => {
      expect(isDeniedProductPath(path)).toBe(true);
    },
  );

  it.each([
    ...fourthReviewerDeniedRoutePaths,
    ...generatedUnseenDeniedRoutePaths,
  ])("centrally denies unseen route prefix %s", (path) => {
    expect(isDeniedProductPath(path)).toBe(true);
  });

  it.each([
    "/products/35pt-magnetic-holder",
    "/en/products/35pt-magnetic-holder",
    "/product/zip-up-ring-binder-slim/",
    "/coin-capsules-for-one-euro-coin-set.html",
    "/products/magazine-size-comic-bags-100ct",
    "/products/magazine-size-resealable-comic-bags-100ct",
    "/products/magazine-size-comic-boards-100ct",
    "/products/life-magazine-size-comic-boards-100ct",
  ])("does not deny structurally safe product path %s", (path) => {
    expect(isDeniedProductPath(path)).toBe(false);
  });

  it.each([
    "/catalog/discart-card-holder",
    "/catalog/research-card-holder",
    "/catalog/preview-card-holder",
    "/catalog/superadmin-card-holder",
  ])("does not deny a non-prefix structural token near miss %s", (path) => {
    expect(isDeniedProductPath(path)).toBe(false);
  });

  it.each(
    reviewerProhibitedMutations.flatMap((mutation) => [
      `/card-holder-${mutation}`,
      `/${mutation}-card-holder`,
      `/CARD-HOLDER-${mutation.toUpperCase()}`,
      `/card_holder_${mutation.replaceAll("-", "_")}`,
    ]),
  )("centrally rejects prohibited candidate mutation %s", (path) => {
    expect(isProhibitedCatalogCandidatePath(path)).toBe(true);
    expect(isDeniedProductPath(path)).toBe(true);
  });

  it.each([
    "/products/one-piece-card-binder",
    "/products/digimon-sleeves",
    "/products/dragon-ball-toploader",
    "/products/disney-card-binder",
    "/products/marvel-comic-bags",
    "/products/star-wars-sleeves",
    "/products/flesh-and-blood-sleeves",
    "/products/weiss-schwarz-sleeves",
    "/products/funko-protector",
  ])("centrally rejects licensed franchise path %s", (path) => {
    expect(isProhibitedCatalogCandidatePath(path)).toBe(true);
    expect(isDeniedProductPath(path)).toBe(true);
  });

  it.each([
    "/magnetic-card-holder-35-pt",
    "/coin-capsules-for-one-euro-coin-set.html",
    "/product/zip-up-ring-binder-slim/",
  ])("keeps relevant candidate path %s", (path) => {
    expect(isProhibitedCatalogCandidatePath(path)).toBe(false);
  });

  it.each(
    fourthReviewerProhibitedMutations.flatMap((mutation) =>
      catalogMutationVariants(mutation).flatMap((variant) => [
        `/card-holder-${variant}`,
        `/${variant}-card-holder`,
      ]),
    ),
  )("centrally rejects bidirectional prohibited semantics %s", (path) => {
    expect(isProhibitedCatalogCandidatePath(path)).toBe(true);
    expect(isDeniedProductPath(path)).toBe(true);
  });

  it.each(
    fifthReviewerAccompanimentMutations.flatMap((mutation) => [
      `/card-holder-${mutation}`,
      `/${mutation}-card-holder`,
    ]),
  )("centrally rejects actual collectible accompaniment %s", (path) => {
    expect(isProhibitedCatalogCandidatePath(path)).toBe(true);
    expect(isDeniedProductPath(path)).toBe(true);
  });

  it.each(
    sixthReviewerAccompanimentMutations.flatMap((mutation) => [
      `/card-holder-${mutation}`,
      `/${mutation}-card-holder`,
    ]),
  )("centrally rejects stopword accompaniment %s", (path) => {
    expect(isProhibitedCatalogCandidatePath(path)).toBe(true);
    expect(isDeniedProductPath(path)).toBe(true);
  });

  it.each(
    seventhReviewerQuantityAccompanimentMutations.flatMap((mutation) => [
      `/card-holder-${mutation}`,
      `/${mutation}-card-holder`,
    ]),
  )("centrally rejects quantity accompaniment %s", (path) => {
    expect(isProhibitedCatalogCandidatePath(path)).toBe(true);
    expect(isDeniedProductPath(path)).toBe(true);
  });

  it.each([
    "/products/generic-card-storage-sleeves",
    "/products/storage-for-generic-card-sleeves",
    "/products/sealed-edge-card-sleeves",
    "/products/deckled-edge-card-holder",
    "/products/card-packaging-holder",
    "/products/card-sleeves-without-pvc",
    "/stamp-albums-with-indices.html",
    "/products/35pt-uv-one-touch-magnetic-holder-display-material",
    "/products/card-sleeves-with-100-card-capacity",
    "/products/card-sleeves-without-cards",
  ])("keeps prohibited-semantic near miss %s", (path) => {
    expect(isProhibitedCatalogCandidatePath(path)).toBe(false);
  });

  it.each([
    ["bcw", "/magnetic-card-holder-phone-case"],
    ["ultra-pro", "/products/phone-card-holder-case"],
    ["lighthouse", "/phone-coin-holders-case.html"],
    ["vault-x", "/products/pokemon-pocket-binder"],
    ["gamegenic", "/product/random-pack-card-holder/"],
    ["cardboard-gold", "/toploader-3x4-phone-case.html"],
    ["slabmags", "/products/medium-sized-bgs-slabmags-phone"],
  ])("rejects required %s false-positive path %s", (sourceId, path) => {
    expect(sourcePatternMatches(sourceId, path)).toBe(false);
  });

  it.each(enabledSourceAdversarialPaths)(
    "%s rejects prohibited first-stage path %s",
    (sourceId, path) => {
      expect(sourcePatternMatches(sourceId, path)).toBe(false);
    },
  );

  it.each(enabledSourceReviewerMutationPaths)(
    "%s directly rejects reviewer mutation path %s",
    (sourceId, path) => {
      expect(isProhibitedCatalogCandidatePath(path)).toBe(true);
      expect(sourcePatternMatches(sourceId, path)).toBe(false);
    },
  );

  it.each([
    ...fourthReviewerConcreteIncludedPaths,
    ...enabledSourceFourthReviewerMutationPaths,
    ...enabledSourceFifthReviewerMutationPaths,
    ...enabledSourceSixthReviewerMutationPaths,
    ...enabledSourceSeventhReviewerMutationPaths,
  ])("%s directly rejects fourth-review path %s", (sourceId, path) => {
    expect(sourcePatternMatches(sourceId, path)).toBe(false);
  });

  it.each([
    ["lighthouse", "/stamp-albums-with-indices.html"],
    [
      "ultra-pro",
      "/products/35pt-uv-one-touch-magnetic-holder-display-material",
    ],
  ])("%s keeps incidental-substring control %s", (sourceId, path) => {
    expect(isProhibitedCatalogCandidatePath(path)).toBe(false);
    expect(sourcePatternMatches(sourceId, path)).toBe(true);
  });

  it.each([
    ["bcw", "/graded-card-bumper-psa-black"],
    ["bcw", "/graded-latch-case-cards-3-rows"],
    ["bcw", "/current-comic-book-mylar-bag-2-mil"],
    ["ultra-pro", "/products/4-pocket-page-for-graded-psa-slabs"],
    ["ultra-pro", "/products/graded-card-box-for-toploaders-one-touch"],
    ["ultra-pro", "/products/magazine-size-comic-bags-100ct"],
    ["ultra-pro", "/products/magazine-size-resealable-comic-bags-100ct"],
    ["ultra-pro", "/products/magazine-size-comic-boards-100ct"],
    ["ultra-pro", "/products/life-magazine-size-comic-boards-100ct"],
    ["slabmags", "/products/matte-black-thick-psa-slabmags"],
    ["slabmags", "/products/medium-sized-bgs-slabmags-metallic-blue"],
    ["lighthouse", "/coin-capsules-grips.html"],
    ["lighthouse", "/basic-stockbooks-hard-cover-black-pages-clear-strips-glassine-interleaves.html"],
    ["lighthouse", "/plastic-coin-box-for-100-coin-flips.html"],
    ["lighthouse", "/pocket-coin-album-for-up-to-48-coins.html"],
    ["lighthouse", "/cargo-mb10-aluminum-coin-case.html"],
    ["lighthouse", "/airbox-coin-boxes-for-quadrum-snaplocks.html"],
  ])("%s accepts reviewed protection path %s", (sourceId, path) => {
    expect(isProhibitedCatalogCandidatePath(path)).toBe(false);
    expect(sourcePatternMatches(sourceId, path)).toBe(true);
  });

  it("keeps a source-level card-capacity control", () => {
    const path = "/products/soft-trading-card-sleeves-with-100-card-capacity";

    expect(isProhibitedCatalogCandidatePath(path)).toBe(false);
    expect(sourcePatternMatches("ultra-pro", path)).toBe(true);
  });

  it("keeps Gamegenic's reviewed trailing slash mandatory", () => {
    const gamegenic = sourceRegistrySchema
      .parse(sourceRegistry)
      .find((source) => source.id === "gamegenic");

    expect(gamegenic).toBeDefined();
    expect(
      gamegenic?.productPathPatterns.some((pattern) =>
        new RegExp(pattern).test("/product/zip-up-ring-binder-slim"),
      ),
    ).toBe(false);
  });

  it.each([
    "/card-sleeves",
    "/resealable-graded-card-sleeves",
    "/3x4-topload-card-holder-premium",
    "/magnetic-card-holder-35-pt",
    "/graded-card-shoe-box",
    "/graded-trading-card-box",
    "/super-vault-graded-cards-storage-box",
    "/comic-book-topload-holder",
    "/current-comic-book-backing-boards",
    "/2x2-coin-snap-dime-black",
    "/coin-tube-quarter",
  ])("BCW accepts reviewed relevant path %s", (path) => {
    const bcw = sourceRegistrySchema
      .parse(sourceRegistry)
      .find((source) => source.id === "bcw");

    expect(bcw).toBeDefined();
    expect(
      bcw?.productPathPatterns.some((pattern) =>
        new RegExp(pattern).test(path),
      ),
    ).toBe(true);
  });

  it.each([
    "/phone-card-sleeves",
    "/tablet-card-sleeves",
    "/33-rpm-record-album-11mm-topload-holder",
    "/8x10-photo-topload-holder",
    "/poster-topload-holder",
    "/11x15x7mm-life-magazine-topload-holder",
    "/toploaders-storage-box-14",
    "/card-sleeves-for-card-games",
    "/coin-operated-phone-holder-storage",
    "/stamp-collection-photo-storage",
  ])("BCW rejects unrelated first-stage path %s", (path) => {
    const bcw = sourceRegistrySchema
      .parse(sourceRegistry)
      .find((source) => source.id === "bcw");

    expect(bcw).toBeDefined();
    expect(
      bcw?.productPathPatterns.some((pattern) =>
        new RegExp(pattern).test(path),
      ),
    ).toBe(false);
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

    expect(researchProductSchema.safeParse(researchProduct).success).toBe(
      false,
    );
  });
});
