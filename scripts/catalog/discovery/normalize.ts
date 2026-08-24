import { z } from "zod";

import {
  isDeniedProductPath,
  rawDiscoveredProductSchema,
  researchProductSchema,
  type ResearchProduct,
  type SourceRegistryEntry,
} from "@/src/catalog/research-schema";

import {
  classifyResearchCategory,
  findProhibitedCompatibilityTerm,
  findProhibitedProductTerm,
} from "./category-map";

export type RawDiscoveredProduct = z.infer<typeof rawDiscoveredProductSchema>;

export type NormalizationRejection = {
  status: "rejected";
  sourceId: string;
  sourceUrl: string;
  brand: string;
  title: string;
  sku: string;
  reasons: string[];
  detail?: string;
};

export type NormalizationResult =
  { status: "accepted"; product: ResearchProduct } | NormalizationRejection;

const sourceKindPriority: Record<SourceRegistryEntry["kind"], number> = {
  manufacturer: 0,
  brand: 1,
  "authorized-distributor": 2,
};

function bestEffortText(value: unknown): string {
  return typeof value === "string" ? value.trim() : "";
}

function rejection(
  raw: Record<string, unknown>,
  reasons: string[],
): NormalizationRejection {
  return {
    status: "rejected",
    sourceId: bestEffortText(raw.sourceId),
    sourceUrl: bestEffortText(raw.sourceUrl),
    brand: bestEffortText(raw.brand),
    title: bestEffortText(raw.title),
    sku: bestEffortText(raw.sku),
    reasons,
  };
}

function prohibitedTermTexts(product: RawDiscoveredProduct): string[] {
  const texts = [product.title, product.description];
  for (const value of Object.values(product.specs)) texts.push(value);
  for (const variant of product.variants) {
    texts.push(variant.title);
    for (const value of Object.values(variant.options)) texts.push(value);
  }
  return texts;
}

function verifiedDimensionsText(
  specs: RawDiscoveredProduct["specs"],
): string | null {
  if (specs.Dimensions) return specs.Dimensions;
  if (specs.Width && specs.Height) {
    return [specs.Width, specs.Height, specs.Depth]
      .filter((value): value is string => Boolean(value))
      .join(" \u00d7 ");
  }
  return null;
}

export function normalizeResearchProduct(
  raw: unknown,
  source: SourceRegistryEntry,
): NormalizationResult {
  const rawRecord =
    raw !== null && typeof raw === "object" && !Array.isArray(raw)
      ? (raw as Record<string, unknown>)
      : {};
  if (bestEffortText(rawRecord.sourceId) !== source.id) {
    throw new Error("Source registry mismatch for raw discovered product");
  }

  const parsed = rawDiscoveredProductSchema.safeParse(raw);
  if (!parsed.success) {
    return rejection(rawRecord, ["invalid-raw-record"]);
  }
  const product = parsed.data;

  if (!source.enabled) {
    return rejection(rawRecord, ["source-disabled"]);
  }

  let sourceUrl: URL;
  try {
    sourceUrl = new URL(product.sourceUrl);
  } catch {
    return rejection(rawRecord, ["invalid-source-url"]);
  }
  if (sourceUrl.origin !== source.origin) {
    return rejection(rawRecord, ["cross-origin-source-url"]);
  }
  if (isDeniedProductPath(sourceUrl.pathname)) {
    return rejection(rawRecord, ["prohibited-source-path"]);
  }

  const prohibitedTerm = findProhibitedProductTerm(
    prohibitedTermTexts(product),
  );
  if (prohibitedTerm) {
    return rejection(rawRecord, [
      `prohibited-term-${prohibitedTerm.replace(/\s+/gu, "-")}`,
    ]);
  }

  const evidence = [
    product.specs.Compatibility,
    product.specs["Card type"],
  ].filter((value): value is string => Boolean(value));
  const prohibitedCompatibility = findProhibitedCompatibilityTerm(evidence);
  if (prohibitedCompatibility) {
    return rejection(rawRecord, [
      `prohibited-compatibility-${prohibitedCompatibility}`,
    ]);
  }
  const classification = classifyResearchCategory({
    title: product.title,
    evidence,
  });
  if (classification.category === null) {
    return rejection(rawRecord, [classification.reason]);
  }

  const completenessReasons: string[] = [];
  const material = product.specs.Material ?? null;
  if (!material) completenessReasons.push("missing-material");
  const dimensionsText = verifiedDimensionsText(product.specs);
  if (!dimensionsText) completenessReasons.push("missing-dimensions");
  const capacity =
    product.specs.Capacity ??
    product.specs.Count ??
    product.specs["Pack quantity"] ??
    null;
  if (!capacity) completenessReasons.push("missing-capacity");
  if (product.price === null || product.price.currency !== "USD") {
    completenessReasons.push("missing-usd-price");
  } else if (product.price.amount <= 0) {
    completenessReasons.push("invalid-price");
  }
  if (completenessReasons.length > 0) {
    return rejection(rawRecord, completenessReasons);
  }

  const mediaApproved = source.mediaRights.status === "approved";
  const research = researchProductSchema.parse({
    ...product,
    category: classification.category,
    materials: [material],
    dimensionsText,
    capacity,
    compatibility: evidence,
    publishable: mediaApproved,
    rejectionReasons: mediaApproved
      ? []
      : [
          source.mediaRights.status === "pending"
            ? "media-rights-pending"
            : "media-rights-denied",
        ],
  });
  return { status: "accepted", product: research };
}

function normalizedIdentityToken(value: string): string {
  return value.toLowerCase().replace(/[^a-z0-9]+/gu, "");
}

function canonicalSourceUrl(value: string): string {
  const url = new URL(value);
  const pathname = url.pathname.replace(/\/+$/u, "");
  return `${url.origin.toLowerCase()}${pathname === "" ? "/" : pathname}`;
}

function preferredRecord(
  current: ResearchProduct,
  candidate: ResearchProduct,
  sourceById: Map<string, SourceRegistryEntry>,
): ResearchProduct {
  const currentSource = sourceById.get(current.sourceId);
  const candidateSource = sourceById.get(candidate.sourceId);
  if (!currentSource || !candidateSource) {
    throw new Error("Unknown source for research product");
  }
  const currentPriority = sourceKindPriority[currentSource.kind];
  const candidatePriority = sourceKindPriority[candidateSource.kind];
  if (candidatePriority !== currentPriority) {
    return candidatePriority < currentPriority ? candidate : current;
  }
  const currentFetched = Date.parse(current.fetchedAt);
  const candidateFetched = Date.parse(candidate.fetchedAt);
  if (candidateFetched !== currentFetched) {
    return candidateFetched > currentFetched ? candidate : current;
  }
  return candidate.sourceUrl < current.sourceUrl ? candidate : current;
}

function collapseByKey(
  products: readonly ResearchProduct[],
  keyOf: (product: ResearchProduct) => string,
  sourceById: Map<string, SourceRegistryEntry>,
): ResearchProduct[] {
  const winners = new Map<string, ResearchProduct>();
  const order: string[] = [];
  for (const product of products) {
    const key = keyOf(product);
    const current = winners.get(key);
    if (!current) {
      winners.set(key, product);
      order.push(key);
      continue;
    }
    winners.set(key, preferredRecord(current, product, sourceById));
  }
  return order.map((key) => winners.get(key) as ResearchProduct);
}

function compareStrings(left: string, right: string): number {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

export function deduplicateResearchProducts(
  products: readonly ResearchProduct[],
  sources: readonly SourceRegistryEntry[],
): ResearchProduct[] {
  const sourceById = new Map(sources.map((source) => [source.id, source]));
  for (const product of products) {
    if (!sourceById.has(product.sourceId)) {
      throw new Error(
        `Unknown source for research product: ${product.sourceId}`,
      );
    }
  }

  const byBrandSku = collapseByKey(
    products,
    (product) =>
      `${normalizedIdentityToken(product.brand)}\u0000${normalizedIdentityToken(product.sku)}`,
    sourceById,
  );
  const byCanonicalUrl = collapseByKey(
    byBrandSku,
    (product) => canonicalSourceUrl(product.sourceUrl),
    sourceById,
  );
  const byBrandTitle = collapseByKey(
    byCanonicalUrl,
    (product) =>
      `${product.brand.trim().toLowerCase()}\u0000${product.title.trim().toLowerCase()}`,
    sourceById,
  );

  return [...byBrandTitle].sort(
    (left, right) =>
      compareStrings(left.category, right.category) ||
      compareStrings(left.brand, right.brand) ||
      compareStrings(left.sku, right.sku) ||
      compareStrings(left.sourceUrl, right.sourceUrl),
  );
}
