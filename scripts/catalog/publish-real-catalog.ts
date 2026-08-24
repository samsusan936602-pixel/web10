import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { pathToFileURL } from "node:url";

import { z } from "zod";

import {
  researchProductSchema,
  type ResearchProduct,
  type SourceRegistryEntry,
} from "@/src/catalog/research-schema";
import {
  catalogSchema,
  categorySchema,
  type Product,
  type ProductVariant,
} from "@/src/catalog/product-schema";

export type MediaRightsEntry = {
  remoteUrl: string;
  localPath: string;
  sha256: string;
  width: number;
  height: number;
  altText: string;
  rightsStatus: "pending" | "approved" | "denied";
  evidence: string;
  reviewer: string;
};

const mediaRightsEntrySchema = z.object({
  remoteUrl: z.url(),
  localPath: z.string().startsWith("/"),
  sha256: z.string().length(64),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  altText: z.string().min(1),
  rightsStatus: z.enum(["pending", "approved", "denied"]),
  evidence: z.string().min(8),
  reviewer: z.string().min(1),
});

export type PublishOptions = {
  candidatesPath: string;
  mediaRightsPath: string;
  outputPath: string;
  selectedIds: string[];
  requireAtLeast: {
    products: number;
    categories: number;
    productsPerCategory: number;
  };
};

export type PublishResult = {
  productsPublished: number;
  categoriesCovered: number;
};

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "");
}

function parseDimensions(text: string): {
  widthMm: number;
  heightMm: number;
  depthMm: number;
} {
  const normalized = text
    .replace(/\u00d7/gu, "x")
    .replace(/[\u201c\u201d]/gu, '"')
    .replace(/[\u2018\u2019]/gu, "'")
    .trim();
  const metricAlternative = [...normalized.matchAll(/\(([^()]*(?:mm|cm)[^()]*)\)/giu)]
    .map((match) => match[1])
    .find((value) => value.split(/\s*x\s*/iu).length >= 2);
  const value = metricAlternative ?? normalized.replace(/\s*\([^()]*\)\s*$/u, "");
  const axes = value.split(/\s*x\s*/iu).map((axis) => axis.trim());
  if (axes.length < 2 || axes.length > 3) {
    throw new Error(`Cannot parse dimensions from: ${text}`);
  }

  const sharedUnit = (() => {
    const units = [...value.matchAll(/(?:^|[^a-z])(mm|cm|in(?:ches?)?)(?=$|[^a-z])/giu)];
    if (units.length > 0) return units.at(-1)?.[1].toLowerCase();
    if (/['"]/u.test(value)) return "in";
    return "in";
  })();

  const numericValue = (axis: string): number => {
    const cleaned = axis
      .replace(/(?:mm|cm|in(?:ches?)?)/giu, "")
      .replace(/['"]/gu, "")
      .trim();
    const mixed = /^(\d+(?:\.\d+)?)\s*(?:-|\s)\s*(\d+)\s*\/\s*(\d+)/u.exec(
      cleaned,
    );
    if (mixed) {
      const denominator = Number(mixed[3]);
      if (denominator === 0) throw new Error(`Cannot parse dimensions from: ${text}`);
      return Number(mixed[1]) + Number(mixed[2]) / denominator;
    }
    const fraction = /^(\d+)\s*\/\s*(\d+)/u.exec(cleaned);
    if (fraction) {
      const denominator = Number(fraction[2]);
      if (denominator === 0) throw new Error(`Cannot parse dimensions from: ${text}`);
      return Number(fraction[1]) / denominator;
    }
    const decimal = /^\d+(?:\.\d+)?/u.exec(cleaned);
    if (!decimal) throw new Error(`Cannot parse dimensions from: ${text}`);
    return Number(decimal[0]);
  };

  const toMm = (axis: string) => {
    const num = numericValue(axis);
    const explicitUnit = /(?:^|[^a-z])(mm|cm|in(?:ches?)?)(?=$|[^a-z])/iu.exec(axis)?.[1];
    const unit = (explicitUnit ?? sharedUnit ?? "in").toLowerCase();
    if (unit === "in") return Math.round(num * 25.4);
    if (unit === "inch" || unit === "inches") return Math.round(num * 25.4);
    if (unit === "cm") return Math.round(num * 10);
    return Math.round(num);
  };
  const mapped = axes.map(toMm);
  const w = mapped[0];
  const h = mapped[1];
  const d = mapped.length > 2 ? mapped[2] : 1;
  if (w <= 0 || h <= 0) throw new Error("Dimensions must be positive");
  return { widthMm: w, heightMm: h, depthMm: Math.max(1, d) };
}

function mapResearchToProduct(
  research: ResearchProduct,
  mediaEntry: MediaRightsEntry,
): Product {
  const dimensions = parseDimensions(research.dimensionsText);
  const handle = slugify(`${research.brand}-${research.title}`);
  const id = slugify(`${research.sourceId}-${research.sku}`);

  const isInStock = research.availability === "in-stock";
  const variant: ProductVariant = isInStock
    ? {
        id: slugify(`${id}-standard`),
        sku: research.sku,
        title: "Standard",
        options: { Pack: "Standard" },
        price: { amount: research.price?.amount ?? 0, currency: "USD" },
        compareAtPrice: null,
        inventoryStatus: "in-stock",
        availableQuantity: 50,
      }
    : {
        id: slugify(`${id}-standard`),
        sku: research.sku,
        title: "Standard",
        options: { Pack: "Standard" },
        price: { amount: research.price?.amount ?? 0, currency: "USD" },
        compareAtPrice: null,
        inventoryStatus: "out-of-stock",
        availableQuantity: 0,
      };

  return {
    id,
    handle,
    title: research.title,
    description:
      research.description ||
      `${research.title} from ${research.brand}. ${research.capacity}. ${research.compatibility.join(", ")}.`,
    category: research.category,
    tags: [research.category, research.brand.toLowerCase(), "licensed-import"],
    featured: false,
    options: [
      {
        name: "Pack",
        values: ["Standard"],
      },
    ],
    variants: [variant],
    materials: research.materials,
    dimensions,
    capacity: research.capacity,
    compatibility: research.compatibility,
    protectionFeatures: research.materials.map((m) => `Made from ${m}`),
    careInstructions: ["Wipe with a clean dry microfiber cloth."],
    warnings: [
      "Verify compatibility with your specific collectibles before use.",
    ],
    media: [
      {
        src: mediaEntry.localPath,
        width: mediaEntry.width,
        height: mediaEntry.height,
        alt: mediaEntry.altText,
      },
    ],
    sourceMetadata: {
      source: research.brand,
      sourceProductId: research.sku,
      sourceUrl: research.sourceUrl,
      authorizationEvidence: mediaEntry.evidence,
    },
    rightsStatus: "licensed-import",
    lastVerifiedAt: research.fetchedAt.slice(0, 10),
  };
}

export function publishRealCatalog(options: PublishOptions): PublishResult {
  const candidates = JSON.parse(readFileSync(options.candidatesPath, "utf8"));
  if (!candidates.accepted || !Array.isArray(candidates.accepted)) {
    throw new Error("Invalid candidates file: missing accepted array");
  }
  const mediaRights = z
    .array(mediaRightsEntrySchema)
    .parse(JSON.parse(readFileSync(options.mediaRightsPath, "utf8")));
  const mediaByRemote = new Map(
    mediaRights.map((entry) => [entry.remoteUrl, entry]),
  );

  const selectedSet = new Set(options.selectedIds);
  const selected = candidates.accepted
    .filter((p: ResearchProduct) => selectedSet.has(`${p.sourceId}-${p.sku}`))
    .map((p: ResearchProduct) => researchProductSchema.parse(p));

  if (selected.length === 0) {
    throw new Error("No selected research records found in candidates");
  }

  const sourceRegistry = JSON.parse(
    readFileSync(join("data", "catalog", "source-registry.json"), "utf8"),
  ) as SourceRegistryEntry[];

  const products: Product[] = [];
  const categoriesCovered = new Set<string>();
  const productsByCategory = new Map<string, number>();

  for (const research of selected) {
    if (!research.publishable) {
      throw new Error(
        `Record ${research.sourceId}-${research.sku} is not publishable: ${research.rejectionReasons.join(", ")}`,
      );
    }
    if (research.remoteMedia.length === 0) {
      throw new Error(
        `Record ${research.sourceId}-${research.sku} has no remote media`,
      );
    }
    const remoteUrl = research.remoteMedia[0].url;
    const mediaEntry = mediaByRemote.get(remoteUrl);
    if (!mediaEntry) {
      throw new Error(`No media rights entry for remote URL: ${remoteUrl}`);
    }
    if (mediaEntry.rightsStatus !== "approved") {
      throw new Error(
        `Media rights ${mediaEntry.rightsStatus} for ${remoteUrl}`,
      );
    }
    if (
      !mediaEntry.localPath.startsWith("/images/products/") &&
      !mediaEntry.localPath.startsWith("/media/products/imported/")
    ) {
      throw new Error(
        `Local media path must be under /images/products/ or /media/products/imported/: ${mediaEntry.localPath}`,
      );
    }

    const source = sourceRegistry.find((s) => s.id === research.sourceId);
    if (!source) throw new Error(`Unknown source: ${research.sourceId}`);

    const product = mapResearchToProduct(research, mediaEntry);
    products.push(product);
    categoriesCovered.add(research.category);
    productsByCategory.set(
      research.category,
      (productsByCategory.get(research.category) ?? 0) + 1,
    );
  }

  if (products.length < options.requireAtLeast.products) {
    throw new Error(
      `At least ${options.requireAtLeast.products} products required, got ${products.length}`,
    );
  }
  if (categoriesCovered.size < options.requireAtLeast.categories) {
    throw new Error(
      `At least ${options.requireAtLeast.categories} categories required, got ${categoriesCovered.size}`,
    );
  }
  for (const category of categorySchema.options) {
    const count = productsByCategory.get(category) ?? 0;
    if (count < options.requireAtLeast.productsPerCategory) {
      throw new Error(
        `At least ${options.requireAtLeast.productsPerCategory} products required for ${category}, got ${count}`,
      );
    }
  }

  const seenIds = new Set<string>();
  const seenSkus = new Set<string>();
  const seenHandles = new Set<string>();
  const seenVariantIds = new Set<string>();
  for (const product of products) {
    if (seenIds.has(product.id)) {
      throw new Error(`Duplicate product id: ${product.id}`);
    }
    seenIds.add(product.id);
    if (seenHandles.has(product.handle)) {
      throw new Error(`Duplicate product handle: ${product.handle}`);
    }
    seenHandles.add(product.handle);
    for (const variant of product.variants) {
      if (seenSkus.has(variant.sku)) {
        throw new Error(`Duplicate variant SKU: ${variant.sku}`);
      }
      seenSkus.add(variant.sku);
      if (seenVariantIds.has(variant.id)) {
        throw new Error(`Duplicate variant id: ${variant.id}`);
      }
      seenVariantIds.add(variant.id);
    }
  }

  const validated = catalogSchema.parse(products);
  mkdirSync(dirname(options.outputPath), { recursive: true });
  const tempPath = `${options.outputPath}.tmp-${process.pid}-${Date.now()}`;
  writeFileSync(tempPath, JSON.stringify(validated, null, 2), "utf8");
  renameSync(tempPath, options.outputPath);

  return {
    productsPublished: validated.length,
    categoriesCovered: categoriesCovered.size,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  const args = process.argv.slice(2);
  const options: PublishOptions = {
    candidatesPath:
      args[0] || join("data", "catalog", "research-candidates.json"),
    mediaRightsPath: args[1] || join("data", "catalog", "media-rights.json"),
    outputPath: args[2] || join("src", "data", "catalog.generated.json"),
    selectedIds: [],
    requireAtLeast: {
      products: 100,
      categories: 5,
      productsPerCategory: 20,
    },
  };
  let i = 3;
  while (i < args.length) {
    if (args[i] === "--select") {
      options.selectedIds.push(args[++i]);
    } else if (args[i] === "--min-products") {
      options.requireAtLeast.products = Number(args[++i]);
    } else if (args[i] === "--min-categories") {
      options.requireAtLeast.categories = Number(args[++i]);
    } else if (args[i] === "--min-products-per-category") {
      options.requireAtLeast.productsPerCategory = Number(args[++i]);
    }
    i += 1;
  }
  try {
    if (options.selectedIds.length === 0) {
      const candidates = JSON.parse(
        readFileSync(options.candidatesPath, "utf8"),
      ) as { accepted?: Array<Pick<ResearchProduct, "sourceId" | "sku">> };
      options.selectedIds = (candidates.accepted ?? []).map(
        (candidate) => `${candidate.sourceId}-${candidate.sku}`,
      );
    }
    const result = publishRealCatalog(options);
    console.log(
      `Published ${result.productsPublished} products across ${result.categoriesCovered} categories`,
    );
    process.exit(0);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exit(1);
  }
}
