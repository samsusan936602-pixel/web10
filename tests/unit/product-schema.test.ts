import {
  catalogSchema,
  productSchema,
  type Product,
} from "@/src/catalog/product-schema";
import { catalog } from "@/src/data/catalog";
import rawCatalog from "@/src/data/catalog.generated.json";

const invalidKnownValues = [
  "                ",
  "unknown",
  "n/a",
  "not available",
  "tbd",
  "to be determined",
  "unspecified",
  "pending",
];

const criticalKnownValueSetters: Array<
  [string, (product: Product, value: string) => void]
> = [
  ["material", (product, value) => (product.materials[0] = value)],
  ["capacity", (product, value) => (product.capacity = value)],
  ["compatibility", (product, value) => (product.compatibility[0] = value)],
  [
    "protection feature",
    (product, value) => (product.protectionFeatures[0] = value),
  ],
  [
    "care instruction",
    (product, value) => (product.careInstructions[0] = value),
  ],
  ["option name", (product, value) => (product.options[0].name = value)],
  [
    "option value",
    (product, value) => (product.options[0].values[0] = value),
  ],
  [
    "variant option name",
    (product, value) => (product.variants[0].options = { [value]: "Standard" }),
  ],
  [
    "variant option value",
    (product, value) => (product.variants[0].options = { Pack: value }),
  ],
  ["media alt", (product, value) => (product.media[0].alt = value)],
];

function makeProduct(index: number): Product {
  const suffix = String(index).padStart(2, "0");

  return {
    id: `product-${suffix}`,
    handle: `concept-product-${suffix}`,
    title: `Concept Product ${suffix}`,
    description:
      "A fictional VAULTED concept fixture with authored demonstration specifications.",
    category: "card-protection",
    tags: ["concept", "ui-fixture"],
    featured: false,
    options: [{ name: "Pack", values: ["Standard"] }],
    variants: [
      {
        id: `variant-${suffix}`,
        sku: `VLT-${suffix}`,
        title: "Standard",
        options: { Pack: "Standard" },
        price: { amount: 999, currency: "USD" },
        compareAtPrice: null,
        inventoryStatus: "out-of-stock",
        availableQuantity: 0,
      },
    ],
    materials: ["Concept material specification"],
    dimensions: { widthMm: 1, heightMm: 1, depthMm: 1 },
    capacity: "Concept capacity specification",
    compatibility: ["Concept compatibility specification"],
    protectionFeatures: ["Concept protection specification"],
    careInstructions: ["Concept care instruction"],
    warnings: [],
    media: [
      {
        src: `/images/products/concept-product-${suffix}.webp`,
        width: 1600,
        height: 1600,
        alt: `VAULTED concept product ${suffix} studio rendering`,
      },
    ],
    sourceMetadata: {
      source: "VAULTED generated concept fixture",
      sourceUrl: "internal://vaulted/generated-concept-fixtures",
    },
    rightsStatus: "owned-generated",
    lastVerifiedAt: "2026-07-14",
  };
}

function makeCatalog(): Product[] {
  return Array.from({ length: 10 }, (_, index) => makeProduct(index + 1));
}

function makeImportedProduct(): Product {
  const product = makeProduct(1);

  return {
    ...product,
    media: [
      {
        ...product.media[0],
        src: "/media/products/imported/reviewed-product.webp",
      },
    ],
    sourceMetadata: {
      source: "Authorized supplier catalog",
      sourceProductId: "supplier-product-001",
      sourceUrl: "https://supplier.example/products/001",
      authorizationEvidence: "Reviewed supplier media authorization record",
    },
    rightsStatus: "licensed-import",
  };
}

describe("productSchema", () => {
  it("accepts a complete VAULTED generated concept", () => {
    expect(productSchema.safeParse(makeProduct(1)).success).toBe(true);
  });

  it.each([0, -1, 999.5])(
    "rejects a non-positive or fractional price amount of %s cents",
    (amount) => {
      const product = makeProduct(1);
      product.variants[0].price.amount = amount;

      expect(productSchema.safeParse(product).success).toBe(false);
    },
  );

  it.each([299, 10_000])(
    "accepts a real positive catalog price amount of %s cents",
    (amount) => {
      const product = makeProduct(1);
      product.variants[0].price.amount = amount;

      expect(productSchema.safeParse(product).success).toBe(true);
    },
  );

  it("rejects a non-USD price", () => {
    const product = makeProduct(1);
    const input = {
      ...product,
      variants: [
        {
          ...product.variants[0],
          price: { amount: 999, currency: "EUR" },
        },
      ],
    };

    expect(productSchema.safeParse(input).success).toBe(false);
  });

  it.each([
    ["src", "https://images.example/product.webp"],
    ["alt", "too short"],
    ["width", 0],
    ["height", -1],
  ])("rejects invalid media %s", (field, value) => {
    const product = makeProduct(1);
    product.media[0] = { ...product.media[0], [field]: value };

    expect(productSchema.safeParse(product).success).toBe(false);
  });

  it.each([
    ["width", 700],
    ["height", 700],
  ])("accepts verified product media with positive %s", (field, value) => {
    const product = makeProduct(1);
    product.media[0] = { ...product.media[0], [field]: value };

    expect(productSchema.safeParse(product).success).toBe(true);
  });

  it.each([
    "/images/products/",
    "/images/products/../secret.webp",
    "/images/products/%2e%2e%2fsecret.webp",
    "/images/products/nested/product.webp",
    "/images/products\\mixed.webp",
    "/media/products/imported/wrong-directory.webp",
  ])("rejects non-canonical generated media path %s", (src) => {
    const product = makeProduct(1);
    product.media[0].src = src;

    expect(productSchema.safeParse(product).success).toBe(false);
  });

  it.each([
    "/media/products/imported/",
    "/media/products/imported/../secret.webp",
    "/media/products/imported/%2e%2e%2fsecret.webp",
    "/media/products/imported/nested/product.webp",
    "/media/products/imported\\mixed.webp",
    "/images/products/wrong-directory.webp",
  ])("rejects non-canonical imported media path %s", (src) => {
    const product = makeImportedProduct();
    product.media[0].src = src;

    expect(productSchema.safeParse(product).success).toBe(false);
  });

  it.each(invalidKnownValues)(
    "rejects blank or sentinel critical values %j",
    (value) => {
      for (const [field, setValue] of criticalKnownValueSetters) {
        const product = makeProduct(1);
        setValue(product, value);

        expect(productSchema.safeParse(product).success, field).toBe(false);
      }
    },
  );

  it("trims meaningful critical known values", () => {
    const product = makeProduct(1);
    product.materials[0] = "  Polypropylene  ";
    product.capacity = "  100 sleeves  ";
    product.options[0].name = "  Pack  ";
    product.options[0].values[0] = "  Standard  ";
    product.variants[0].options = { "  Pack  ": "  Standard  " };
    product.media[0].alt = "  VAULTED product on a neutral background  ";

    const result = productSchema.parse(product);

    expect(result.materials[0]).toBe("Polypropylene");
    expect(result.capacity).toBe("100 sleeves");
    expect(result.options[0]).toEqual({ name: "Pack", values: ["Standard"] });
    expect(result.variants[0].options).toEqual({ Pack: "Standard" });
    expect(result.media[0].alt).toBe(
      "VAULTED product on a neutral background",
    );
  });

  it("accepts imported records with HTTPS evidence and reviewed imported media", () => {
    expect(productSchema.safeParse(makeImportedProduct()).success).toBe(true);
  });

  it("accepts owned imports with HTTPS evidence and reviewed imported media", () => {
    const product = makeImportedProduct();
    product.rightsStatus = "owned-import";

    expect(productSchema.safeParse(product).success).toBe(true);
  });

  it("rejects imported records without a source product ID", () => {
    const product = makeImportedProduct();
    delete product.sourceMetadata.sourceProductId;

    expect(productSchema.safeParse(product).success).toBe(false);
  });

  it("rejects imported records without authorization evidence", () => {
    const product = makeImportedProduct();
    delete product.sourceMetadata.authorizationEvidence;

    expect(productSchema.safeParse(product).success).toBe(false);
  });

  it("rejects imported records without an HTTPS source", () => {
    const product = makeImportedProduct();
    product.sourceMetadata.sourceUrl = "http://supplier.example/products/001";

    expect(productSchema.safeParse(product).success).toBe(false);
  });

  it("rejects imported records without reviewed imported media", () => {
    const product = makeImportedProduct();
    product.media[0].src = "/images/products/unreviewed-product.webp";

    expect(productSchema.safeParse(product).success).toBe(false);
  });

  it.each(invalidKnownValues)(
    "rejects blank or sentinel import provenance values %j",
    (value) => {
      const provenanceSetters: Array<
        [string, (product: Product, nextValue: string) => void]
      > = [
        [
          "source",
          (product, nextValue) =>
            (product.sourceMetadata.source = nextValue),
        ],
        [
          "sourceProductId",
          (product, nextValue) =>
            (product.sourceMetadata.sourceProductId = nextValue),
        ],
        [
          "authorizationEvidence",
          (product, nextValue) =>
            (product.sourceMetadata.authorizationEvidence = nextValue),
        ],
      ];

      for (const [field, setValue] of provenanceSetters) {
        const product = makeImportedProduct();
        setValue(product, value);

        expect(productSchema.safeParse(product).success, field).toBe(false);
      }
    },
  );

  it("trims meaningful import provenance values", () => {
    const product = makeImportedProduct();
    product.sourceMetadata.source = "  Authorized supplier catalog  ";
    product.sourceMetadata.sourceProductId = "  supplier-product-001  ";
    product.sourceMetadata.authorizationEvidence =
      "  Reviewed supplier media authorization record  ";

    const result = productSchema.parse(product);

    expect(result.sourceMetadata.source).toBe("Authorized supplier catalog");
    expect(result.sourceMetadata.sourceProductId).toBe("supplier-product-001");
    expect(result.sourceMetadata.authorizationEvidence).toBe(
      "Reviewed supplier media authorization record",
    );
  });

  it("rejects a generated concept with a non-internal source", () => {
    const product = makeProduct(1);
    product.sourceMetadata.sourceUrl = "https://vaulted.example/concepts/001";

    expect(productSchema.safeParse(product).success).toBe(false);
  });

  it.each([
    "internal://",
    "internal://vaulted/../secret",
    "internal://vaulted/%2e%2e/secret",
    "internal://vaulted//generated-concept-fixtures",
    "internal://vaulted/generated-concept-fixtures?draft=true",
    " internal://vaulted/generated-concept-fixtures",
  ])("rejects a non-canonical generated source %s", (sourceUrl) => {
    const product = makeProduct(1);
    product.sourceMetadata.sourceUrl = sourceUrl;

    expect(productSchema.safeParse(product).success).toBe(false);
  });

  it.each([
    ["out-of-stock", 1],
    ["in-stock", 0],
    ["low-stock", 0],
  ] as const)(
    "rejects inconsistent %s inventory with quantity %i",
    (inventoryStatus, availableQuantity) => {
      const product = makeProduct(1);
      product.variants[0].inventoryStatus = inventoryStatus;
      product.variants[0].availableQuantity = availableQuantity;

      expect(productSchema.safeParse(product).success).toBe(false);
    },
  );

  it("rejects a verification date after the current UTC date deterministically", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-15T23:59:59.000Z"));

    try {
      const product = makeProduct(1);
      product.lastVerifiedAt = "2026-07-16";

      expect(productSchema.safeParse(product).success).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("accepts a verification date equal to the current UTC date", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-07-15T00:00:00.000Z"));

    try {
      const product = makeProduct(1);
      product.lastVerifiedAt = "2026-07-15";

      expect(productSchema.safeParse(product).success).toBe(true);
    } finally {
      vi.useRealTimers();
    }
  });
});

describe("catalogSchema", () => {
  it("rejects a product with no rights status", () => {
    const result = catalogSchema.safeParse([{ id: "bad" }]);

    expect(result.success).toBe(false);
  });

  it("rejects duplicate product ids", () => {
    const catalog = makeCatalog();
    catalog[1].id = catalog[0].id;

    expect(catalogSchema.safeParse(catalog).success).toBe(false);
  });

  it("rejects duplicate product handles", () => {
    const catalog = makeCatalog();
    catalog[1].handle = catalog[0].handle;

    expect(catalogSchema.safeParse(catalog).success).toBe(false);
  });

  it("rejects duplicate variant ids across products", () => {
    const catalog = makeCatalog();
    catalog[1].variants[0].id = catalog[0].variants[0].id;

    expect(catalogSchema.safeParse(catalog).success).toBe(false);
  });

  it("rejects duplicate variant SKUs across products", () => {
    const catalog = makeCatalog();
    catalog[1].variants[0].sku = catalog[0].variants[0].sku;

    expect(catalogSchema.safeParse(catalog).success).toBe(false);
  });
});

describe("generated catalog", () => {
  it("parses the generated JSON through the canonical runtime boundary", () => {
    expect(catalogSchema.parse(rawCatalog)).toEqual(catalog);
  });

  it("emits a publishable real catalog across all five approved categories", () => {
    expect(catalog.length).toBeGreaterThanOrEqual(10);
    expect(new Set(catalog.map((product) => product.category)).size).toBe(5);
    expect(
      catalog.every(
        (product) =>
          product.rightsStatus === "licensed-import" &&
          product.sourceMetadata.sourceUrl.startsWith("https://") &&
          product.media.every((media) =>
            media.src.startsWith("/media/products/imported/"),
          ),
      ),
    ).toBe(true);
  });

  it("keeps all published product and variant identifiers unique", () => {
    const variants = catalog.flatMap((product) => product.variants);

    expect(new Set(catalog.map((product) => product.id)).size).toBe(
      catalog.length,
    );
    expect(new Set(catalog.map((product) => product.handle)).size).toBe(
      catalog.length,
    );
    expect(new Set(variants.map((variant) => variant.id)).size).toBe(
      variants.length,
    );
    expect(new Set(variants.map((variant) => variant.sku)).size).toBe(
      variants.length,
    );
  });
});
