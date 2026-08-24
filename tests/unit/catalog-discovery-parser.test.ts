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
  it("accepts an explicit reviewed brand fallback without weakening the default identity gate", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@context": "http://schema.org/",
      "@type": "Product",
      name: "Coin Capsules GRIPS",
      sku: "800200",
      additionalProperty: { name: "Material", value: "Acrylic" },
      image: "https://www.lighthouse.us/media/grips.jpg",
      offers: {
        "@type": "Offer",
        price: "6.50",
        priceCurrency: "USD",
        availability: "http://schema.org/InStock",
      },
    })}</script>`;

    expect(extractProductJsonLd(html)).toEqual([]);
    expect(
      extractProductJsonLd(html, { reviewedBrandFallback: "LIGHTHOUSE" }),
    ).toEqual([
      expect.objectContaining({
        brand: "LIGHTHOUSE",
        title: "Coin Capsules GRIPS",
        sku: "800200",
        price: { amount: 650, currency: "USD" },
      }),
    ]);
  });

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

  it("accepts a ProductGroup that directly supplies a verified SKU", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "ProductGroup",
      name: "Graded Card Case",
      sku: "UP-16221",
      brand: "Ultra PRO",
      offers: { price: "95.99", priceCurrency: "USD" },
      image: "https://fixtures.example.test/media/graded-case.webp",
    })}</script>`;

    expect(extractProductJsonLd(html)).toEqual([
      expect.objectContaining({
        title: "Graded Card Case",
        sku: "UP-16221",
        brand: "Ultra PRO",
      }),
    ]);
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
  it("uses only the configured official-source brand fallback for LIGHTHOUSE JSON-LD", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@context": "http://schema.org/",
      "@type": "Product",
      name: "Coin Capsules GRIPS",
      sku: "800200",
      additionalProperty: { name: "Material", value: "Acrylic" },
      image: "https://www.lighthouse.us/media/grips.jpg",
      offers: {
        "@type": "Offer",
        price: "6.50",
        priceCurrency: "USD",
        availability: "http://schema.org/InStock",
      },
    })}</script>`;

    expect(
      parseProductPage({
        sourceId: "lighthouse",
        sourceUrl: "https://www.lighthouse.us/coin-capsules-grips.html",
        fetchedAt: context.fetchedAt,
        html,
      }),
    ).toMatchObject({
      brand: "LIGHTHOUSE",
      title: "Coin Capsules GRIPS",
      sku: "800200",
      price: { amount: 650, currency: "USD" },
    });
  });

  it("extracts bounded LIGHTHOUSE facts from the official title and primary description", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@context": "http://schema.org/",
      "@type": "Product",
      name: "Pocket Coin Album up to 48 Coins",
      sku: "314775",
      image: "https://www.lighthouse.us/media/pocket-album.jpg",
      offers: {
        "@type": "Offer",
        price: "12.95",
        priceCurrency: "USD",
        availability: "http://schema.org/InStock",
      },
    })}</script>
      <div class="product-description">
        <div id="product-descriptions">
          <p>Sturdy leatherette cover with 8 clear PVC pages. Overall size: 5 1/2 x 4 x 1/2 in.</p>
        </div>
      </div>`;

    expect(
      parseProductPage({
        sourceId: "lighthouse",
        sourceUrl: "https://www.lighthouse.us/pocket-coin-album-up-to-48-coins.html",
        fetchedAt: context.fetchedAt,
        html,
      }).specs,
    ).toEqual({
      Material: "leatherette",
      Dimensions: "5 1/2 x 4 x 1/2 in",
      Capacity: "48 coins",
      Compatibility: "coins",
    });
  });

  it("reads explicit LIGHTHOUSE count and two-axis dimensions from a fixed product title", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "Double Pocket Coin Flips 2x2 in",
      sku: "302448",
      offers: {
        "@type": "Offer",
        price: "19.95",
        priceCurrency: "USD",
      },
    })}</script>
      <div class="product-description"><p>Made from rigid unplasticized vinyl. Pack of 100 flips.</p></div>`;

    expect(
      parseProductPage({
        sourceId: "lighthouse",
        sourceUrl: "https://www.lighthouse.us/double-pocket-coin-flips-2x2.html",
        fetchedAt: context.fetchedAt,
        html,
      }).specs,
    ).toMatchObject({
      Material: "rigid unplasticized vinyl",
      Dimensions: "2x2 in",
      Capacity: "100 flips",
      Compatibility: "coins",
    });
  });

  it.each([
    [
      "CARGO MB5 Aluminum Coin Cases",
      "Coin cases made of aluminum, holds 5 MB or 3 MBXL coin boxes. Overall size: 12 x 10 x 5 in.",
      "5 coin boxes",
    ],
    [
      "CLASSIC GRANDE Album for QUADRUM Square Coin Capsules",
      "Elegant leatherette cover with 5 coin album pages for up to 100 QUADRUM snaplocks. Overall size: 11 x 13 x 3 in.",
      "100 QUADRUM snaplocks",
    ],
    [
      "VOLTERRA Display Coin Case for Certified Coin Slabs",
      "Coin case with 3 wooden trays, each holds 8 slabs. Dimensions: 13 x 10 x 2 in.",
      "8 slabs",
    ],
    [
      'Classic GRANDE Album with M12K Sheets for 2.5 x2.5" coin holders',
      'Elegant leatherette cover, complete with 10 M12K clear coin sheets for up to 120 2.5 x2.5" holders. Overall size: 9.5 x 12 in.',
      "120 holders",
    ],
  ])("reads reviewed LIGHTHOUSE capacity wording for %s", (title, copy, capacity) => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: title,
      sku: `LH-${capacity}`,
      offers: {
        "@type": "Offer",
        price: "49.95",
        priceCurrency: "USD",
      },
    })}</script>
      <div class="product-description"><div id="product-descriptions"><p>${copy}</p></div></div>`;

    expect(
      parseProductPage({
        sourceId: "lighthouse",
        sourceUrl: "https://www.lighthouse.us/reviewed-coin-case.html",
        fetchedAt: context.fetchedAt,
        html,
      }).specs.Capacity,
    ).toBe(capacity);
  });

  it("reads a BCW product identity only from the reviewed primary product container", () => {
    const html = `
      <main>
        <div class="product-info-main">
          <h1><span itemprop="name">Graded Trading Card Box</span></h1>
          <meta itemprop="sku" content="1-BX-GRADED" />
          <a class="brands-link"><span class="review_sub_title">BCW</span></a>
          <div class="price-box"><span class="custom_price">$12.99</span></div>
          <div class="stock available"></div>
          <div class="product attribute overview">
            <div itemprop="description"><ul>
              <li>Holds 50 standard graded card slabs</li>
              <li>Made of acid-free corrugated board</li>
              <li>Inside dimensions: 12 1/4 x 5 3/4 x 3 7/8 in.</li>
            </ul></div>
          </div>
        </div>
        <div class="product media">
          <div class="gallery-placeholder">
            <img class="gallery-placeholder__image" src="https://www.bcwsupplies.com/media/graded-box.jpg" />
          </div>
        </div>
      </main>`;

    expect(
      parseProductPage({
        sourceId: "bcw",
        sourceUrl: "https://www.bcwsupplies.com/graded-trading-card-box",
        fetchedAt: context.fetchedAt,
        html,
      }),
    ).toMatchObject({
      brand: "BCW",
      title: "Graded Trading Card Box",
      sku: "1-BX-GRADED",
      price: { amount: 1299, currency: "USD" },
      availability: "in-stock",
      specs: {
        Capacity: "50 standard graded card slabs",
        Compatibility: "standard graded card slabs",
        Material: "acid-free corrugated board",
        Dimensions: "12 1/4 x 5 3/4 x 3 7/8 in",
      },
      remoteMedia: [
        {
          url: "https://www.bcwsupplies.com/media/graded-box.jpg",
          width: null,
          height: null,
        },
      ],
    });
  });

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

  it("reads labeled tables from a product specifications section", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "12-Pocket Exo-Tec Zip Binder",
      sku: "VX-EX01-12BK",
      brand: "Vault X",
    })}</script>
      <section class="product-specifications-section">
        <table class="dimensions">
          <tr><td class="label">Height</td><td class="value">350mm</td></tr>
          <tr><td class="label">Width</td><td class="value">330mm</td></tr>
          <tr><td class="label">Depth</td><td class="value">30-45mm</td></tr>
          <tr><td class="label">Capacity</td><td class="value">480 Cards</td></tr>
        </table>
      </section>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Height: "350mm",
      Width: "330mm",
      Depth: "30-45mm",
      Capacity: "480 Cards",
    });
  });

  it("extracts facts from Vault X's current product description markup", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "Seamless Rigid Toploaders 35pt",
      sku: "VX-PR01-00CL25",
      brand: "Vault X",
      image: "https://us.vaultx.com/media/toploader.jpg",
      offers: {
        "@type": "Offer",
        price: "7.99",
        priceCurrency: "USD",
      },
    })}</script>
      <div id="product-description" class="product__description">
        <p>The Vault X Rigid Toploaders provide premium protection for all standard size sports and trading cards up to 35pt.</p>
        <ul>
          <li>Made from stationery-grade, archival-safe PVC, free from plasticisers and stearates</li>
        </ul>
        <p>The internal dimensions are 70mm x 98mm (2.8&quot; x 3.8&quot;), these protectors are made from durable, thick PVC.</p>
      </div>
      <fieldset>
        <input type="radio" name="Pack Size" value="25 Pack" checked />
      </fieldset>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Compatibility: "standard size sports and trading cards",
      Material: "stationery-grade, archival-safe PVC",
      Dimensions: '70mm x 98mm (2.8" x 3.8")',
      Capacity: "25 Pack",
    });
  });

  it("extracts Vault X magnetic-holder fit and internal dimensions", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "Magnetic Card Holders 35pt",
      sku: "VX-PR02-00CL5",
      brand: "Vault X",
      offers: {
        "@type": "Offer",
        price: "9.99",
        priceCurrency: "USD",
      },
    })}</script>
      <div class="product__description"><ul>
        <li>For standard-size cards up to 35pt thickness (64mm x 89mm internal size)</li>
        <li>Made from stationery-grade, non-PVC materials</li>
      </ul></div>
      <input type="radio" name="Pack Size" value="5 Pack" checked />`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Compatibility: "standard-size cards up to 35pt thickness",
      Dimensions: "64mm x 89mm",
      Material: "stationery-grade, non-PVC materials",
      Capacity: "5 Pack",
    });
  });

  it("maps explicit material and fit feature rows inside a specifications section", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "12-Pocket Exo-Tec Zip Binder",
      sku: "VX-EX01-12BK",
      brand: "Vault X",
    })}</script>
      <section class="product-specifications-section">
        <table>
          <tr><td class="label">Width</td><td class="value">330mm</td></tr>
          <tr><td class="label">Height</td><td class="value">350mm</td></tr>
          <tr><td class="label">Capacity</td><td class="value">480 Cards</td></tr>
        </table>
        <table class="features">
          <tr><td class="feature-icon"></td><td>Water-resistant Exo-Tec material</td></tr>
          <tr><td class="feature-icon"></td><td>Fits standard size gaming cards</td></tr>
        </table>
      </section>`;

    expect(parseProductPage({ ...context, html }).specs).toMatchObject({
      Material: "Water-resistant Exo-Tec material",
      Compatibility: "standard size gaming cards",
    });
  });

  it("extracts bounded facts from a main product-description bullet list", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "ProductGroup",
      name: "Graded Card Case",
      sku: "UP-16221",
      brand: "Ultra PRO",
    })}</script>
      <div class="product-description">
        <ul>
          <li>Graded Card Case for securely storing and transporting up to 100 graded card slabs</li>
          <li>Made of extra-thick ABS with an IP67 waterproof and dustproof rating</li>
          <li>Measures 14.6 in x 14 in x 7 in and includes handle for easy transport</li>
        </ul>
      </div>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Capacity: "100 graded card slabs",
      Compatibility: "graded card slabs",
      Material: "extra-thick ABS",
      Dimensions: "14.6 in x 14 in x 7 in",
    });
  });

  it("extracts Ultra PRO ONE-TOUCH material, fit, dimensions, and thickness", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "ProductGroup",
      name: "35PT UV ONE-TOUCH Magnetic Holder (5ct)",
      sku: "81575",
      brand: "Ultra PRO",
      offers: {
        "@type": "Offer",
        price: "3.99",
        priceCurrency: "USD",
      },
    })}</script>
      <div class="product-description">
        <p>The holder is made with non-PVC materials to provide acid-free protection. This model can hold standard cards (2-1/2&quot; X 3-1/2&quot;) up to 35pt in thickness.</p>
      </div>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Material: "non-PVC materials",
      Compatibility: "standard cards",
      Dimensions: '2-1/2" X 3-1/2"',
      Capacity: "35pt thickness",
    });
  });

  it("extracts a reviewed Slabmags product identity and graded-slab facts", () => {
    const html = `
      <meta property="og:title" content="Medium Sized BGS Slabmags Case - Matte Black - Slabmags" />
      <meta property="og:image" content="https://slabmags.com/cdn/shop/files/SM-BGS-M-BLA.jpg" />
      <meta property="product:price:amount" content="24.99" />
      <meta property="product:price:currency" content="USD" />
      <variant-sku>SKU: SM-BGS-M-BLA</variant-sku>
      <div class="product-info__description">
        <p>
          <strong>Features</strong><br />
          • Aluminum Alloy Frame<br />
          • Full Front / Back Crack Resistant Tempered Glass<br />
          • 3.50 L x 0.57 W x 5.38 H inch<br />
          • Compatible card thickness: 11.5mm Size And Under<br />
          <strong>What's in the box</strong><br />
          • 1 Slabmags® Case
        </p>
      </div>`;

    expect(
      parseProductPage({
        sourceId: "slabmags",
        sourceUrl:
          "https://slabmags.com/products/medium-sized-bgs-slabmags-black",
        fetchedAt: context.fetchedAt,
        html,
      }),
    ).toMatchObject({
      brand: "Slabmags",
      title: "Medium Sized BGS Slabmags Case - Matte Black",
      sku: "SM-BGS-M-BLA",
      price: { amount: 2499, currency: "USD" },
      specs: {
        Material: "Aluminum Alloy Frame",
        Dimensions: "3.50 L x 0.57 W x 5.38 H inch",
        Capacity: "1 graded card slab",
        Compatibility: "BGS graded card slabs up to 11.5mm thickness",
      },
      remoteMedia: [
        {
          url: "https://slabmags.com/cdn/shop/files/SM-BGS-M-BLA.jpg",
          width: null,
          height: null,
        },
      ],
    });
  });

  it("extracts comic bag facts from explicit product copy", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "ProductGroup",
      name: "Current Size Comic Bags (100ct)",
      sku: "81975",
      brand: "Ultra PRO",
    })}</script>
      <div class="product-description">
        <p>Ultra-clear bags. 100 per pack, acid-free, and no PVC.</p>
        <ul>
          <li>Stores Current size comics up to 6-7/8 in x 10-1/2 in</li>
          <li>High quality 2 mil archival-safe polypropylene</li>
          <li>Acid-Free / No PVC</li>
        </ul>
      </div>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Capacity: "100 per pack",
      Compatibility: "Current size comics",
      Dimensions: "6-7/8 in x 10-1/2 in",
      Material: "2 mil archival-safe polypropylene",
    });
  });

  it("extracts comic board material, size, compatibility, and title count", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "ProductGroup",
      name: "Current Size Comic Boards (100ct)",
      sku: "80250",
      brand: "Ultra PRO",
    })}</script>
      <div class="product-description">
        <p>Current size comic boards. 100 per pack. Size: 6-3/4&quot; x 10-1/2&quot;. 24 point board.</p>
        <ul>
        <li>Current comic board size 6-3/4&quot; x 10-1/2&quot;</li>
        <li>24 Points, white on both sides, coated on one side</li>
        <li>Archival-safe, non-PVC materials</li>
        </ul>
      </div>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Dimensions: '6-3/4" x 10-1/2"',
      Compatibility: "Current size comics",
      Material: "Archival-safe, non-PVC materials",
      Capacity: "100 per pack",
    });
  });

  it("extracts comic preserver facts from explicit product copy", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "ProductGroup",
      name: "Silver Age Size Comic Preservers (10ct)",
      sku: "85343",
      brand: "Ultra PRO",
    })}</script>
      <div class="product-description">
        <p>The ultimate bag and board combination is available in a 10 count pack.</p>
        <ul>
          <li>For comic books measuring up to 7-1/4&quot; x 10-1/2&quot;</li>
          <li>Heavy gauge and archival safe polypropylene film (Acid-free / No PVC)</li>
        </ul>
      </div>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Capacity: "10 per pack",
      Compatibility: "comic books",
      Dimensions: '7-1/4" x 10-1/2"',
      Material: "Heavy gauge and archival safe polypropylene film",
    });
  });

  it("extracts flexible comic page facts without inferring a material", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "ProductGroup",
      name: "Flexible Current and Silver Age Size Comic Pages (100ct)",
      sku: "81697",
      brand: "Ultra PRO",
    })}</script>
      <div class="product-description">
        <p>Ultra-clear, archival-safe pages designed to hold comics with 7-1/4&quot; x 10-1/2&quot; dimensions or smaller. Fits both Current and Silver Age comics.</p>
        <ul>
          <li>Stores Current and Silver Age size comic books</li>
          <li>Fits 3-Ring binders</li>
          <li>Acid-Free/ No PVC</li>
        </ul>
      </div>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Dimensions: '7-1/4" x 10-1/2"',
      Compatibility: "Current and Silver Age comics",
      Material: "Acid-Free/ No PVC",
      Capacity: "100 per pack",
    });
  });

  it("extracts Life Magazine board material from its explicit board weight", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "ProductGroup",
      name: "Life Magazine Size Comic Boards (100ct)",
      sku: "80255",
      brand: "Ultra PRO",
    })}</script>
      <div class="product-description">
        <p>Life Magazine size boards. 100 per pack. Size: 10-7/8&quot; x 15&quot;. 24 point board.</p>
        <ul>
          <li>Life Magazine Board size 10-7/8&quot; x 15&quot;</li>
          <li>24 Points, white on both sides, coated on one side</li>
        </ul>
      </div>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Capacity: "100 per pack",
      Compatibility: "Life Magazine size comics",
      Dimensions: '10-7/8" x 15"',
      Material: "24 point board",
    });
  });

  it("extracts Signature Series comic cover facts", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "ProductGroup",
      name: "Signature Series Comic Bags (10ct)",
      sku: "84825",
      brand: "Ultra PRO",
    })}</script>
      <div class="product-description"><ul>
        <li>Sized for &quot;Current&quot; size comics, sized up to 6-7/8&quot; x 10-1/2&quot;</li>
        <li>Ten (10) archival-safe, acid-free polypropylene covers per pack</li>
      </ul></div>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Compatibility: "Current size comics",
      Dimensions: '6-7/8" x 10-1/2"',
      Material: "archival-safe, acid-free polypropylene",
      Capacity: "10 per pack",
    });
  });

  it("extracts comic divider fit and overall dimensions", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "ProductGroup",
      name: "White Comic Dividers (25ct)",
      sku: "81112",
      brand: "Ultra PRO",
    })}</script>
      <div class="product-description">
        <p>Constructed from rigid, acid-free material with no PVC and fits in most comic storage boxes.</p>
        <ul>
          <li>Overall dimension of 7-1/2&quot; x 11&quot; (190.5mm x 279.4mm)</li>
          <li>25 per pack, 12 packs per case</li>
        </ul>
      </div>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Material: "rigid, acid-free material",
      Compatibility: "most comic storage boxes",
      Dimensions: '7-1/2" x 11" (190.5mm x 279.4mm)',
      Capacity: "25 per pack",
    });
  });

  it("extracts coin case facts only from explicit product detail copy", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "CARGO L12 Coin Case for Flips or QUADRUM",
      sku: "339227",
      brand: "LIGHTHOUSE",
    })}</script>
      <div class="product-details"><p>Aluminum coin case complete with 12 trays for up to 180 flips or QUADRUM.</p></div>
      <div class="product-description">
        <p>Coin case CARGO L12 with 12 trays for 180 2x2 '' coinholders. Lined throughout in blue velour.</p>
        <p>Dimensions (L/W/H): 16 x 9-3/8 x 5 in.</p>
      </div>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Material: "Aluminum",
      Capacity: "180 coin holders",
      Compatibility: "2x2 coin holders",
      Dimensions: "16 x 9-3/8 x 5 in",
    });
  });

  it("extracts leatherette coin case facts from explicit product copy", () => {
    const html = `<script type="application/ld+json">${JSON.stringify({
      "@type": "Product",
      name: "PRESIDIO Coin Case for Coin Flips or QUADRUM",
      sku: "340969",
      brand: "LIGHTHOUSE",
    })}</script>
      <div class="product-details"><p>Leatherette coin case with padded lid, fabric inner lining, black. Holds up to 100 coin flips or snaplocks.</p></div>
      <div class="product-description">
        <p>Stylish black leatherette coin case with padded lid, finely stitched seams and black fabric inner lining. Holds up to100 QUADRUM snaplocks or 2x2 coin flips. The enclosed stoppers support partially filled rows.</p>
        <p>Dimensions: 8 5/8 x 5 7/8 x 2 1/2 in.</p>
      </div>`;

    expect(parseProductPage({ ...context, html }).specs).toEqual({
      Material: "Leatherette",
      Capacity: "100 coin holders",
      Compatibility: "QUADRUM snaplocks or 2x2 coin flips",
      Dimensions: "8 5/8 x 5 7/8 x 2 1/2 in",
    });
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
