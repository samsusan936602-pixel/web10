import {
  catalogSchema,
  productSchema,
  type Product,
} from "@/src/catalog/product-schema";
import { catalog } from "@/src/data/catalog";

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

  it.each([998, 10_000, 999.5])(
    "rejects a non-catalog price amount of %s cents",
    (amount) => {
      const product = makeProduct(1);
      product.variants[0].price.amount = amount;

      expect(productSchema.safeParse(product).success).toBe(false);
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

  it("accepts imported records with HTTPS evidence and reviewed imported media", () => {
    expect(productSchema.safeParse(makeImportedProduct()).success).toBe(true);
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

  it("rejects a generated concept with a non-internal source", () => {
    const product = makeProduct(1);
    product.sourceMetadata.sourceUrl = "https://vaulted.example/concepts/001";

    expect(productSchema.safeParse(product).success).toBe(false);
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
  it("emits ten clearly identified VAULTED fictional concepts with no more than eight featured", () => {
    expect(catalog).toHaveLength(10);
    expect(catalog.filter((product) => product.featured)).toHaveLength(8);
    expect(
      catalog.every(
        (product) =>
          product.rightsStatus === "owned-generated" &&
          product.sourceMetadata.source ===
            "VAULTED generated fictional concept fixture" &&
          product.sourceMetadata.sourceUrl ===
            "internal://vaulted/generated-concept-fixtures" &&
          product.description.includes(
            "fictional VAULTED UI-development concept",
          ),
      ),
    ).toBe(true);
  });

  it("uses the approved illustrative demo inventory values for every concept variant", () => {
    expect(
      catalog.every((product) =>
        product.variants.every(
          (variant) =>
            variant.inventoryStatus === "in-stock" &&
            variant.availableQuantity === 50,
        ),
      ),
    ).toBe(true);
  });
});
