import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { extractProductJsonLd } from "@/scripts/catalog/discovery/json-ld";
import { parseProductPage } from "@/scripts/catalog/discovery/html-product";
import { rawDiscoveredProductSchema } from "@/src/catalog/research-schema";

const fixturePath = (name: string) =>
  resolve("tests", "fixtures", "catalog-discovery", name);
const fixture = (name: string) => readFileSync(fixturePath(name), "utf8");
const context = {
  sourceId: "fixture-source",
  sourceUrl: "https://fixtures.example.test/products/invented-holder",
  fetchedAt: "2026-07-15T04:00:00.000Z",
};

describe("extractProductJsonLd", () => {
  it("skips malformed blocks and extracts nested Product arrays and graphs", () => {
    const products = extractProductJsonLd(fixture("shopify-product.html"));

    expect(products).toHaveLength(1);
    expect(products[0]).toMatchObject({
      brand: "Fixture Works",
      title: "Invented Clear Card Sleeve",
      sku: "OWN-SLV-100",
      price: { amount: 1234, currency: "USD" },
      availability: "in-stock",
      specs: { Material: "Archival polymer", Capacity: "100 sleeves" },
      variants: [
        {
          sku: "OWN-SLV-100-STD",
          title: "Standard",
          options: { Compatibility: "Standard card" },
        },
        {
          sku: "OWN-SLV-100-TALL",
          title: "Tall",
          options: { Compatibility: "Tall card" },
        },
      ],
      remoteMedia: [
        {
          url: "https://fixtures.example.test/media/sleeve-front.webp",
          width: 1600,
          height: 1600,
        },
      ],
    });
    expect(products[0]).not.toHaveProperty("description");
    expect(JSON.stringify(products[0])).not.toMatch(/review|rating|marketing/i);
  });

  it("ignores ProductGroup unless it contains a real Product variant", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "ProductGroup",
      name: "Group only",
      hasVariant: [
        {
          "@type": "Product",
          name: "Invented Holder Variant",
          sku: "OWN-VAR-1",
          brand: "Fixture Works",
          additionalProperty: { name: "Fit", value: "Standard card" },
        },
      ],
    })}</script>`;

    expect(extractProductJsonLd(html)).toEqual([
      expect.objectContaining({
        sku: "OWN-VAR-1",
        title: "Invented Holder Variant",
      }),
    ]);
    expect(
      extractProductJsonLd(
        '<script type="application/ld+json">{"@type":"ProductGroup","sku":"GROUP-1"}</script>',
      ),
    ).toEqual([]);
  });

  it("requires a verified SKU or MPN and accepts Product type case-insensitively", () => {
    const missingSku =
      '<script type="application/ld+json">{"@type":"Product","name":"No id"}</script>';
    const mpn =
      '<script type="application/ld+json">{"@type":["Thing","product"],"name":"With MPN","mpn":"OWN-MPN-1","brand":"Fixture Works","additionalProperty":{"name":"Fit","value":"Coin"}}</script>';

    expect(extractProductJsonLd(missingSku)).toEqual([]);
    expect(extractProductJsonLd(mpn)[0]?.sku).toBe("OWN-MPN-1");
  });

  it("uses only valid USD offers and is deterministic for offer arrays", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "Offer Fixture",
      sku: "OWN-OFFER-1",
      brand: "Fixture Works",
      additionalProperty: { name: "Fit", value: "Card" },
      offers: [
        { price: "9.99", priceCurrency: "EUR" },
        { price: "NaN", priceCurrency: "USD" },
        { price: "-2", priceCurrency: "USD" },
        { price: "10.005", priceCurrency: "USD" },
        { price: "11.25" },
        { lowPrice: "12.50", priceCurrency: "USD" },
        { price: "13.00", priceCurrency: "USD" },
      ],
    })}</script>`;

    expect(extractProductJsonLd(html)[0]?.price).toEqual({
      amount: 1250,
      currency: "USD",
    });
  });

  it("rejects conflicting duplicate variants and factual labels", () => {
    const duplicateVariant = `<script type="application/ld+json">${JSON.stringify(
      {
        "@type": "Product",
        name: "Conflict",
        sku: "OWN-CONFLICT",
        brand: "Fixture Works",
        additionalProperty: { name: "Fit", value: "Card" },
        hasVariant: [
          {
            "@type": "Product",
            name: "One",
            sku: "OWN-DUP",
            additionalProperty: { name: "Fit", value: "A" },
          },
          {
            "@type": "Product",
            name: "Two",
            sku: "OWN-DUP",
            additionalProperty: { name: "Fit", value: "B" },
          },
        ],
      },
    )}</script>`;
    const duplicateSpec = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "Conflict",
      sku: "OWN-CONFLICT",
      brand: "Fixture Works",
      additionalProperty: [
        { name: "Material", value: "A" },
        { name: " material ", value: "B" },
      ],
    })}</script>`;

    expect(() => extractProductJsonLd(duplicateVariant)).toThrow(
      /variant conflict/i,
    );
    expect(() => extractProductJsonLd(duplicateSpec)).toThrow(
      /specification conflict/i,
    );
  });

  it("fails closed for hostile media metadata and excessive graph work", () => {
    const unsafeMedia = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "Unsafe",
      sku: "OWN-UNSAFE",
      brand: "Fixture Works",
      additionalProperty: { name: "Fit", value: "Card" },
      image: {
        url: "https://user:pass@fixtures.example.test/a.webp",
        width: 100,
      },
      __proto__: { polluted: true },
    })}</script>`;
    const tooMuchWork = `<script type="application/ld+json">${JSON.stringify({
      "@graph": Array.from({ length: 501 }, (_, index) => ({
        "@type": "Thing",
        name: String(index),
      })),
    })}</script>`;
    const maliciousKey =
      '<script type="application/ld+json">{"@type":"Product","name":"Unsafe","sku":"OWN-KEY","brand":"Fixture Works","additionalProperty":{"name":"Fit","value":"Card"},"__proto__":{"polluted":true}}</script>';

    expect(() => extractProductJsonLd(unsafeMedia)).toThrow(/media/i);
    expect(() => extractProductJsonLd(tooMuchWork)).toThrow(/work limit/i);
    expect(() => extractProductJsonLd(maliciousKey)).toThrow(/malicious/i);
    expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
  });

  it("allows only normalized factual specification and variant-option labels", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "Factual Label Fixture",
      sku: "OWN-LABEL-1",
      brand: "Fixture Works",
      additionalProperty: [
        { name: " product dimensions ", value: "3 × 4 in" },
        { name: "WIDTH", value: "3 in" },
        { name: "height", value: "4 in" },
        { name: "depth", value: "1 in" },
        { name: "thickness", value: "35 pt" },
        { name: "size", value: "Standard" },
        { name: "materials", value: "Polypropylene" },
        { name: "capacity", value: "20 cards" },
        { name: "count", value: "20" },
        { name: "pack qty", value: "2" },
        { name: "compatible with", value: "Standard cards" },
        { name: "card type", value: "Trading card" },
        { name: "finish", value: "Clear" },
        { name: "colour", value: "Clear" },
        { name: "UV protection", value: "99% UV blocking" },
      ],
      hasVariant: {
        "@type": "Product",
        name: "Blue",
        sku: "OWN-LABEL-1-BLUE",
        additionalProperty: [
          { name: "color", value: "Blue" },
          { name: "fit", value: "Standard card" },
        ],
      },
    })}</script>`;

    expect(extractProductJsonLd(html)[0]).toMatchObject({
      specs: {
        Dimensions: "3 × 4 in",
        Width: "3 in",
        Height: "4 in",
        Depth: "1 in",
        Thickness: "35 pt",
        Size: "Standard",
        Material: "Polypropylene",
        Capacity: "20 cards",
        Count: "20",
        "Pack quantity": "2",
        Compatibility: "Standard cards",
        "Card type": "Trading card",
        Finish: "Clear",
        Color: "Clear",
        "UV protection": "99% UV blocking",
      },
      variants: [
        {
          sku: "OWN-LABEL-1-BLUE",
          options: { Color: "Blue", Compatibility: "Standard card" },
        },
      ],
    });
  });

  it("rejects prohibited, unknown, and unbounded additionalProperty facts", () => {
    const page = (name: string, value: string) =>
      `<script type="application/ld+json">${JSON.stringify({
        "@type": "Product",
        name: "Rejected Fact Fixture",
        sku: "OWN-REJECT-1",
        brand: "Fixture Works",
        additionalProperty: { name, value },
      })}</script>`;

    for (const label of [
      "Customer review",
      "Rating",
      "Testimonial",
      "Marketing story",
      "Description",
      "FAQ answer",
      "Recommendation",
      "Customer photo",
    ]) {
      expect(() => extractProductJsonLd(page(label, "Five stars"))).toThrow(
        /prohibited factual label/i,
      );
    }
    expect(() => extractProductJsonLd(page("Shelf appeal", "High"))).toThrow(
      /unsupported factual label/i,
    );
    expect(() =>
      extractProductJsonLd(
        page(
          "Material",
          "This deliberately long invented paragraph contains far too many words to be a bounded specification value and continues with promotional narrative that cannot be treated as a verified factual product attribute in the research catalog.",
        ),
      ),
    ).toThrow(/bounded factual value/i);
    expect(() =>
      extractProductJsonLd(page("UV protection", "Best protection ever")),
    ).toThrow(/factual UV value/i);
    expect(() => extractProductJsonLd(page("UV", "101% UV blocking"))).toThrow(
      /factual UV value/i,
    );
  });
});

describe("parseProductPage", () => {
  it("returns a schema-valid Shopify factual record with explicit context", () => {
    const result = parseProductPage({
      ...context,
      html: fixture("shopify-product.html"),
    });

    expect(rawDiscoveredProductSchema.parse(result)).toEqual(result);
    expect(result.fetchedAt).toBe(context.fetchedAt);
    expect(result.description).toBe("");
  });

  it("merges only reviewed Magento facts and exact USD price meta fallback", () => {
    const result = parseProductPage({
      ...context,
      html: fixture("magento-product.html"),
    });

    expect(result).toMatchObject({
      sku: "OWN-SLAB-24",
      price: { amount: 2450, currency: "USD" },
      specs: {
        Material: "Acid-free board",
        Capacity: "24 graded slabs",
        Compatibility: "Standard graded slabs",
      },
      description: "",
    });
    expect(result.specs).not.toHaveProperty("UV protection");
    expect(JSON.stringify(result)).not.toMatch(
      /review text|recommended item|unverified claim/i,
    );
  });

  it("ignores generic tables and prohibited review, UGC, recommendation, and customer-photo containers", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "Container Fixture",
      sku: "OWN-CONT-1",
      brand: "Fixture Works",
      additionalProperty: { name: "Material", value: "Safe fact" },
    })}</script>
      <table><tr><th>Capacity</th><td>Generic table</td></tr></table>
      <section class="reviews"><div data-product-specifications><table><tr><th>Material</th><td>Review</td></tr></table></div></section>
      <section data-ugc><div data-product-specs><table><tr><th>Material</th><td>UGC</td></tr></table></div></section>
      <section class="recommendations"><div class="product-specifications"><table><tr><th>Material</th><td>Recommendation</td></tr></table></div></section>
      <section class="customer-photos"><div id="product-specifications"><table><tr><th>Material</th><td>Photo note</td></tr></table></div></section>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Material: "Safe fact",
    });
  });

  it("normalizes reviewed spec markup and fails closed on conflicting HTML values", () => {
    const product = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "Whitespace Fixture",
      sku: "OWN-SPACE-1",
      brand: "Fixture Works",
      additionalProperty: { name: "Material", value: "Board" },
    })}</script>`;
    const safe = `${product}<div data-product-specifications><div><span> Capacity </span><span> 20 <b>slabs</b> </span></div></div>`;
    const conflict = `${product}<div data-product-specifications><table><tr><th>Material</th><td>Plastic</td></tr></table></div>`;

    expect(parseProductPage({ ...context, html: safe }).specs.Capacity).toBe(
      "20 slabs",
    );
    expect(() => parseProductPage({ ...context, html: conflict })).toThrow(
      /specification conflict/i,
    );
  });

  it("rejects absent identity and does not infer missing currency", () => {
    const missingIdentity =
      '<script type="application/ld+json">{"@type":"Product","name":"No SKU","brand":"Fixture Works","additionalProperty":{"name":"Fit","value":"Card"}}</script>';
    const missingCurrency = `<script type="application/ld+json">${JSON.stringify(
      {
        "@type": "Product",
        name: "No Currency",
        sku: "OWN-NOCUR-1",
        brand: "Fixture Works",
        additionalProperty: { name: "Fit", value: "Card" },
        offers: { price: "8.00" },
      },
    )}</script><meta property="og:product:price:amount" content="9.00">`;

    expect(() =>
      parseProductPage({ ...context, html: missingIdentity }),
    ).toThrow(/product/i);
    expect(
      parseProductPage({ ...context, html: missingCurrency }).price,
    ).toBeNull();
  });

  it("removes compound prohibited subtrees before Product JSON-LD and specification parsing", () => {
    const recommendedProduct = JSON.stringify({
      "@type": "Product",
      name: "Recommended Product",
      sku: "OWN-REC-1",
      brand: "Fixture Works",
      additionalProperty: { name: "Material", value: "Recommendation" },
    });
    const canonicalProduct = JSON.stringify({
      "@type": "Product",
      name: "Canonical Product",
      sku: "OWN-CANON-1",
      brand: "Fixture Works",
      additionalProperty: { name: "Material", value: "Acid-free board" },
    });
    const html = `
      <section class="product-recommendations"><script type="application/ld+json">${recommendedProduct}</script></section>
      <section id="customerReviews"><script type="application/ld+json">${recommendedProduct}</script></section>
      <section data-section-type="related-products"><script type="application/ld+json">${recommendedProduct}</script></section>
      <section class="FAQAccordion"><script type="application/ld+json">${recommendedProduct}</script></section>
      <script type="application/ld+json">${canonicalProduct}</script>
      <div data-product-specifications>
        <table><tr><th>Material</th><td>Acid-free board <span class="customerReviews">Five stars</span><span data-section="testimonials">Loved it</span></td></tr></table>
      </div>`;

    const result = parseProductPage({ ...context, html });
    expect(result.sku).toBe("OWN-CANON-1");
    expect(result.specs.Material).toBe("Acid-free board");

    expect(() =>
      parseProductPage({
        ...context,
        html: `<section class="product-recommendations"><script type="application/ld+json">${recommendedProduct}</script></section>`,
      }),
    ).toThrow(/no verified Product/i);
  });

  it("removes abbreviated and concatenated prohibited containers before parsing", () => {
    const recommendedProduct = JSON.stringify({
      "@type": "Product",
      name: "Recommended Product",
      sku: "OWN-REC-2",
      brand: "Fixture Works",
      additionalProperty: { name: "Material", value: "Recommendation" },
    });
    const canonicalProduct = JSON.stringify({
      "@type": "Product",
      name: "Canonical Product",
      sku: "OWN-CANON-2",
      brand: "Fixture Works",
      additionalProperty: { name: "Material", value: "Acid-free board" },
    });
    const html = `
      <section class="recs"><script type="application/ld+json">${recommendedProduct}</script></section>
      <aside class="rec-products"><script type="application/ld+json">${recommendedProduct}</script></aside>
      <section id="faqsection"><script type="application/ld+json">${recommendedProduct}</script></section>
      <section data-upsell><div data-product-specifications><table><tr><th>Count</th><td>500</td></tr></table></div></section>
      <section class="cross-sell"><div data-product-specs><table><tr><th>Capacity</th><td>9 pockets</td></tr></table></div></section>
      <section class="similar-products"><div class="product-specifications"><table><tr><th>Size</th><td>Oversized</td></tr></table></div></section>
      <div class="reviewbox"><span itemprop="sku">IGNORED-REVIEW-SKU</span></div>
      <script type="application/ld+json">${canonicalProduct}</script>
      <div data-product-specifications><table><tr><th>Material</th><td>Acid-free board</td></tr></table></div>`;

    const result = parseProductPage({ ...context, html });
    expect(result.sku).toBe("OWN-CANON-2");
    expect(result.specs).toEqual({ Material: "Acid-free board" });

    for (const container of [
      '<section class="recs">',
      '<aside class="rec-products">',
      "<section data-upsell>",
      '<section class="cross-sell">',
      '<div class="reviewbox">',
      '<section id="faqsection">',
    ]) {
      expect(() =>
        parseProductPage({
          ...context,
          html: `${container}<script type="application/ld+json">${recommendedProduct}</script></section>`,
        }),
      ).toThrow(/no verified Product/i);
    }
  });

  it("fails closed when the same Product identity reports conflicting facts", () => {
    const identityProduct = (overrides: Record<string, unknown>) =>
      `<script type="application/ld+json">${JSON.stringify({
        "@type": "Product",
        name: "Same Identity",
        sku: "OWN-SAME-2",
        brand: "Fixture Works",
        additionalProperty: { name: "Material", value: "Board" },
        offers: { price: "10.00", priceCurrency: "USD" },
        ...overrides,
      })}</script>`;

    expect(() =>
      parseProductPage({
        ...context,
        html:
          identityProduct({}) +
          identityProduct({ offers: { price: "12.00", priceCurrency: "USD" } }),
      }),
    ).toThrow(/conflicting product facts/i);
    expect(() =>
      parseProductPage({
        ...context,
        html:
          identityProduct({}) +
          identityProduct({
            additionalProperty: { name: "Material", value: "Plastic" },
          }),
      }),
    ).toThrow(/conflicting product facts/i);
    expect(
      parseProductPage({
        ...context,
        html: identityProduct({}) + identityProduct({}),
      }).price,
    ).toEqual({ amount: 1000, currency: "USD" });
  });

  it("keeps page roots whose utility classes merely combine prohibited tokens", () => {
    const canonical = JSON.stringify({
      "@type": "Product",
      name: "Body Class Fixture",
      sku: "OWN-BODY-1",
      brand: "Fixture Works",
      additionalProperty: { name: "Material", value: "Board" },
    });
    const recommended = JSON.stringify({
      "@type": "Product",
      name: "Recommended",
      sku: "OWN-BODY-REC",
      brand: "Fixture Works",
      additionalProperty: { name: "Material", value: "Recommendation" },
    });
    const html = `<html><body class="single-product woocommerce fusion-woo-related-columns-3 has-reviews">
      <script type="application/ld+json">${canonical}</script>
      <section class="related-products"><script type="application/ld+json">${recommended}</script></section>
      <div data-product-specifications><table><tr><th>Material</th><td>Board</td></tr></table></div>
    </body></html>`;

    const result = parseProductPage({ ...context, html });
    expect(result.sku).toBe("OWN-BODY-1");
    expect(result.specs).toEqual({ Material: "Board" });
  });

  it("fails closed for multiple distinct non-excluded Product identities", () => {
    const product = (sku: string, title: string) =>
      `<script type="application/ld+json">${JSON.stringify({
        "@type": "Product",
        name: title,
        sku,
        brand: "Fixture Works",
        additionalProperty: { name: "Material", value: "Board" },
      })}</script>`;

    expect(() =>
      parseProductPage({
        ...context,
        html: product("OWN-FIRST", "First") + product("OWN-SECOND", "Second"),
      }),
    ).toThrow(/multiple distinct Product identities/i);

    expect(
      parseProductPage({
        ...context,
        html: product("OWN-SAME", "Same") + product("OWN-SAME", "Same"),
      }).sku,
    ).toBe("OWN-SAME");
  });

  it("collects every reviewed HTML SKU and rejects distinct conflicts", () => {
    const product = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "SKU Fixture",
      sku: "OWN-SKU-1",
      brand: "Fixture Works",
      additionalProperty: { name: "Material", value: "Board" },
    })}</script>`;

    expect(
      parseProductPage({
        ...context,
        html: `${product}<span itemprop="sku"> OWN-SKU-1 </span><span itemprop="sku">OWN-SKU-1</span><section id="customerReviews"><span itemprop="sku">IGNORED-REVIEW-SKU</span></section>`,
      }).sku,
    ).toBe("OWN-SKU-1");
    expect(() =>
      parseProductPage({
        ...context,
        html: `${product}<span itemprop="sku">OWN-SKU-1</span><span itemprop="sku">OWN-SKU-2</span>`,
      }),
    ).toThrow(/conflicting reviewed product SKU/i);
  });
});
