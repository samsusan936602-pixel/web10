import { mkdtempSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { describe, expect, it } from "vitest";

import {
  buildResearchExport,
  parseDiscoveryArgs,
  writeFileAtomically,
} from "@/scripts/catalog/discovery/run";
import {
  normalizeResearchProduct,
  type NormalizationRejection,
} from "@/scripts/catalog/discovery/normalize";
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

const manufacturer = makeSource();
const distributor = makeSource({
  id: "topps-supplies",
  origin: "https://www.topps.com",
  kind: "authorized-distributor",
  trustTier: "secondary",
  robotsUrl: "https://www.topps.com/robots.txt",
  sitemapUrls: ["https://www.topps.com/sitemap.xml"],
});
const registry = [manufacturer, distributor];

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

function accepted(
  raw: Record<string, unknown>,
  source: SourceRegistryEntry = manufacturer,
): ResearchProduct {
  const result = normalizeResearchProduct(raw, source);
  if (result.status !== "accepted") {
    throw new Error(`Expected accepted: ${result.reasons.join(", ")}`);
  }
  return result.product;
}

function rejected(
  raw: Record<string, unknown>,
  source: SourceRegistryEntry = manufacturer,
): NormalizationRejection {
  const result = normalizeResearchProduct(raw, source);
  if (result.status !== "rejected") throw new Error("Expected rejected");
  return result;
}

const sleeve = accepted(makeRaw());
const slabBox = accepted(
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
);
const distributorDuplicate = accepted(
  makeRaw({
    sourceId: "topps-supplies",
    sourceUrl: "https://www.topps.com/products/bcw-card-sleeves",
    price: { amount: 349, currency: "USD" },
    fetchedAt: "2026-07-15T09:00:00.000Z",
  }),
  distributor,
);
const boosterRejection = rejected(
  makeRaw({
    title: "Booster Pack Holder",
    sourceUrl: "https://www.bcwsupplies.com/products/showcase-holder",
  }),
);
const genericRejection = rejected(
  makeRaw({
    title: "Storage Box Large",
    sourceUrl: "https://www.bcwsupplies.com/products/large-box",
  }),
);

const exportInput = {
  accepted: [sleeve, slabBox, distributorDuplicate],
  rejected: [boosterRejection, genericRejection],
  sources: registry,
  sourceNotes: { "topps-supplies": ["source-disabled"] },
  generatedAt: "2026-07-15T12:00:00.000Z",
};

describe("parseDiscoveryArgs", () => {
  it("accepts configured source ids and a bounded max-products", () => {
    expect(
      parseDiscoveryArgs(
        [
          "--source",
          "bcw",
          "--source",
          "topps-supplies",
          "--max-products",
          "25",
        ],
        registry,
      ),
    ).toEqual({
      sourceIds: ["bcw", "topps-supplies"],
      maxProducts: 25,
      productUrls: [],
      mergeExisting: false,
    });
  });

  it("accepts an explicit request to merge into the existing research export", () => {
    expect(
      parseDiscoveryArgs(
        ["--source", "bcw", "--merge-existing"],
        registry,
      ).mergeExisting,
    ).toBe(true);
  });

  it("accepts only selected-source product URLs that match reviewed paths", () => {
    expect(
      parseDiscoveryArgs(
        [
          "--source",
          "bcw",
          "--product-url",
          "https://www.bcwsupplies.com/products/card-sleeves-standard",
        ],
        registry,
      ).productUrls,
    ).toEqual(["https://www.bcwsupplies.com/products/card-sleeves-standard"]);

    expect(() =>
      parseDiscoveryArgs(
        [
          "--source",
          "bcw",
          "--product-url",
          "https://example.test/products/graded-card-case",
        ],
        registry,
      ),
    ).toThrow(/unapproved --product-url/i);
  });

  it("rejects unknown sources, arbitrary origins, and invalid bounds", () => {
    expect(() => parseDiscoveryArgs(["--source", "evil"], registry)).toThrow(
      /unknown source/i,
    );
    expect(() =>
      parseDiscoveryArgs(["--source", "https://evil.example.com"], registry),
    ).toThrow(/unknown source/i);
    expect(() => parseDiscoveryArgs([], registry)).toThrow(
      /at least one --source/i,
    );
    expect(() =>
      parseDiscoveryArgs(["--source", "bcw", "--source", "bcw"], registry),
    ).toThrow(/duplicate source/i);
    for (const bound of ["0", "501", "abc", "1.5", "-3"]) {
      expect(() =>
        parseDiscoveryArgs(
          ["--source", "bcw", "--max-products", bound],
          registry,
        ),
      ).toThrow(/max-products/i);
    }
    expect(() =>
      parseDiscoveryArgs(["--source", "bcw", "--unknown-flag"], registry),
    ).toThrow(/unknown argument/i);
  });
});

describe("buildResearchExport", () => {
  it("produces byte-identical output for differently ordered inputs", () => {
    const forward = buildResearchExport(exportInput);
    const reversed = buildResearchExport({
      ...exportInput,
      accepted: [...exportInput.accepted].reverse(),
      rejected: [...exportInput.rejected].reverse(),
    });

    expect(forward.candidatesJson).toBe(reversed.candidatesJson);
    expect(forward.report).toBe(reversed.report);
  });

  it("deduplicates accepted records and rejected source URLs", () => {
    const parsed = JSON.parse(
      buildResearchExport(exportInput).candidatesJson,
    ) as {
      accepted: ResearchProduct[];
      rejected: NormalizationRejection[];
    };

    const skus = parsed.accepted.map((product) =>
      `${product.brand}\u0000${product.sku}`.toLowerCase(),
    );
    expect(new Set(skus).size).toBe(skus.length);
    expect(parsed.accepted).toHaveLength(2);
    expect(
      parsed.accepted.find((product) => product.sku === "1-SSLV-100")?.sourceId,
    ).toBe("bcw");

    const doubled = buildResearchExport({
      ...exportInput,
      rejected: [...exportInput.rejected, boosterRejection],
    });
    const parsedDoubled = JSON.parse(doubled.candidatesJson) as {
      rejected: NormalizationRejection[];
    };
    const urls = parsedDoubled.rejected.map((record) => record.sourceUrl);
    expect(new Set(urls).size).toBe(urls.length);
  });

  it("summarizes rejection reasons identically across orderings", () => {
    const forward = JSON.parse(
      buildResearchExport(exportInput).candidatesJson,
    ) as { rejectionSummary: Record<string, number> };
    const reversed = JSON.parse(
      buildResearchExport({
        ...exportInput,
        rejected: [...exportInput.rejected].reverse(),
      }).candidatesJson,
    ) as { rejectionSummary: Record<string, number> };

    expect(forward.rejectionSummary).toEqual(reversed.rejectionSummary);
    expect(forward.rejectionSummary["prohibited-term-booster"]).toBe(1);
    expect(forward.rejectionSummary["not-strongly-related"]).toBe(1);
  });

  it("keeps every media-rights-pending record non-publishable in the export", () => {
    const parsed = JSON.parse(
      buildResearchExport(exportInput).candidatesJson,
    ) as { accepted: ResearchProduct[] };
    for (const product of parsed.accepted) {
      expect(product.publishable).toBe(false);
      expect(product.rejectionReasons).toContain("media-rights-pending");
    }
  });

  it("reports source domain, category, SKU, completeness, media rights, and verification time", () => {
    const { report } = buildResearchExport(exportInput);

    expect(report).toContain("www.bcwsupplies.com");
    expect(report).toContain("card-protection");
    expect(report).toContain("graded-storage");
    expect(report).toContain("1-SSLV-100");
    expect(report).toContain("complete");
    expect(report).toContain("pending");
    expect(report).toContain("2026-07-15T04:00:00.000Z");
    expect(report).toContain("source-disabled");
    expect(report).toContain("prohibited-term-booster");
  });
});

describe("writeFileAtomically", () => {
  it("writes through a sibling temporary file and leaves no residue", () => {
    const directory = mkdtempSync(join(tmpdir(), "vaulted-export-"));
    const target = join(directory, "research-candidates.json");

    writeFileAtomically(target, '{"ok":true}\n');

    expect(existsSync(target)).toBe(true);
    expect(readFileSync(target, "utf8")).toBe('{"ok":true}\n');
    expect(readdirSync(directory)).toEqual(["research-candidates.json"]);
  });
});
