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
          options: { Fit: "Standard card" },
        },
        {
          sku: "OWN-SLV-100-TALL",
          title: "Tall",
          options: { Fit: "Tall card" },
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
});
