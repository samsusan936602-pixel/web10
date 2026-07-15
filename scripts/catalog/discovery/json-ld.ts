import { load } from "cheerio";

type PlainRecord = Record<string, unknown>;

export type ExtractedProductFacts = {
  brand: string;
  title: string;
  sku: string;
  price: { amount: number; currency: "USD" } | null;
  availability: "in-stock" | "low-stock" | "out-of-stock" | "unknown";
  specs: Record<string, string>;
  variants: Array<{
    sku: string;
    title: string;
    options: Record<string, string>;
  }>;
  remoteMedia: Array<{
    url: string;
    width: number | null;
    height: number | null;
  }>;
};

const maxGraphDepth = 12;
const maxGraphNodes = 500;
const unavailable =
  /^(?:unknown|n\/?a|not available|tbd|to be determined|unspecified|pending)$/iu;
const dangerousKeys = new Set(["__proto__", "constructor", "prototype"]);

function isPlainRecord(value: unknown): value is PlainRecord {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

function factualText(value: unknown) {
  if (typeof value !== "string" && typeof value !== "number") return null;
  const text = load(String(value), null, false)
    .text()
    .replace(/\s+/gu, " ")
    .trim();
  return text !== "" && !unavailable.test(text) ? text : null;
}

function hasProductType(value: unknown) {
  const types = Array.isArray(value) ? value : [value];
  return types.some(
    (type) => typeof type === "string" && type.toLowerCase() === "product",
  );
}

function hasProductGroupType(value: unknown) {
  const types = Array.isArray(value) ? value : [value];
  return types.some(
    (type) => typeof type === "string" && type.toLowerCase() === "productgroup",
  );
}

function assertSafeKeys(value: unknown, depth = 0, budget = { nodes: 0 }) {
  if (depth > maxGraphDepth) throw new Error("JSON-LD work limit exceeded");
  if (value === null || typeof value !== "object") return;
  budget.nodes += 1;
  if (budget.nodes > maxGraphNodes)
    throw new Error("JSON-LD work limit exceeded");

  if (Array.isArray(value)) {
    for (const item of value) assertSafeKeys(item, depth + 1, budget);
    return;
  }
  if (!isPlainRecord(value)) return;
  for (const [key, child] of Object.entries(value)) {
    if (dangerousKeys.has(key))
      throw new Error("Malicious JSON-LD key rejected");
    assertSafeKeys(child, depth + 1, budget);
  }
}

function collectProductNodes(
  value: unknown,
  output: PlainRecord[],
  budget: { nodes: number },
  depth = 0,
) {
  if (depth > maxGraphDepth) throw new Error("JSON-LD work limit exceeded");
  if (value === null || typeof value !== "object") return;
  budget.nodes += 1;
  if (budget.nodes > maxGraphNodes)
    throw new Error("JSON-LD work limit exceeded");

  if (Array.isArray(value)) {
    for (const item of value)
      collectProductNodes(item, output, budget, depth + 1);
    return;
  }
  if (!isPlainRecord(value)) return;

  if (hasProductType(value["@type"])) {
    output.push(value);
    return;
  }

  if ("@graph" in value) {
    collectProductNodes(value["@graph"], output, budget, depth + 1);
  }
  if (hasProductGroupType(value["@type"]) && "hasVariant" in value) {
    collectProductNodes(value.hasVariant, output, budget, depth + 1);
  }
}

function values(value: unknown) {
  return Array.isArray(value) ? value : value === undefined ? [] : [value];
}

function addFact(
  record: Record<string, string>,
  seenLabels: Map<string, string>,
  labelValue: unknown,
  factValue: unknown,
) {
  const label = factualText(labelValue);
  const value = factualText(factValue);
  if (!label || !value) return;
  if (dangerousKeys.has(label.toLowerCase())) {
    throw new Error("Malicious specification label rejected");
  }

  const identity = label.toLocaleLowerCase("en-US");
  const previousLabel = seenLabels.get(identity);
  if (previousLabel) {
    if (record[previousLabel] !== value) {
      throw new Error(`Specification conflict for ${label}`);
    }
    return;
  }
  seenLabels.set(identity, label);
  record[label] = value;
}

function extractProperties(value: unknown) {
  const record: Record<string, string> = {};
  const seen = new Map<string, string>();
  for (const property of values(value)) {
    if (!isPlainRecord(property)) continue;
    addFact(record, seen, property.name, property.value);
  }
  return record;
}

function extractBrand(value: unknown) {
  if (isPlainRecord(value)) return factualText(value.name);
  return factualText(value);
}

function parseUsdCents(value: unknown) {
  const text = factualText(value);
  if (!text || !/^\d+(?:\.\d{1,2})?$/u.test(text)) return null;
  const [whole, decimal = ""] = text.split(".");
  const amount = Number(whole) * 100 + Number(decimal.padEnd(2, "0"));
  return Number.isSafeInteger(amount) && amount >= 0 ? amount : null;
}

function extractPrice(offers: unknown) {
  for (const offer of values(offers)) {
    if (!isPlainRecord(offer) || factualText(offer.priceCurrency) !== "USD") {
      continue;
    }
    const amount = parseUsdCents(offer.price ?? offer.lowPrice);
    if (amount !== null) return { amount, currency: "USD" as const };
  }
  return null;
}

function availabilityFrom(value: unknown) {
  const text = factualText(value)?.toLowerCase();
  if (!text) return "unknown" as const;
  const token = text.split(/[\/#]/u).at(-1);
  if (token === "instock") return "in-stock" as const;
  if (token === "limitedavailability") return "low-stock" as const;
  if (token === "outofstock" || token === "soldout")
    return "out-of-stock" as const;
  return "unknown" as const;
}

function extractAvailability(offers: unknown) {
  for (const offer of values(offers)) {
    if (!isPlainRecord(offer)) continue;
    const availability = availabilityFrom(offer.availability);
    if (availability !== "unknown") return availability;
  }
  return "unknown" as const;
}

function mediaUrl(value: string) {
  const trimmed = value.trim();
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    throw new Error("Invalid remote media URL");
  }
  if (
    trimmed !== url.href ||
    url.protocol !== "https:" ||
    url.username !== "" ||
    url.password !== "" ||
    url.hash !== ""
  ) {
    throw new Error("Invalid remote media URL");
  }
  return url.href;
}

function positiveInteger(value: unknown) {
  if (value === undefined || value === null || value === "") return null;
  const parsed = typeof value === "number" ? value : Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) {
    throw new Error("Invalid remote media dimensions");
  }
  return parsed;
}

function extractMedia(value: unknown) {
  const media: ExtractedProductFacts["remoteMedia"] = [];
  const byUrl = new Map<string, ExtractedProductFacts["remoteMedia"][number]>();

  for (const item of values(value)) {
    let rawUrl: unknown;
    let width: number | null = null;
    let height: number | null = null;
    if (typeof item === "string") {
      rawUrl = item;
    } else if (isPlainRecord(item)) {
      rawUrl = item.url ?? item.contentUrl;
      width = positiveInteger(item.width);
      height = positiveInteger(item.height);
      if ((width === null) !== (height === null)) {
        throw new Error("Invalid remote media dimension combination");
      }
    } else {
      continue;
    }
    if (typeof rawUrl !== "string") continue;
    const url = mediaUrl(rawUrl);
    const candidate = { url, width, height };
    const previous = byUrl.get(url);
    if (previous) {
      if (previous.width !== width || previous.height !== height) {
        throw new Error("Conflicting remote media metadata");
      }
      continue;
    }
    byUrl.set(url, candidate);
    media.push(candidate);
  }
  return media;
}

function extractVariants(value: unknown) {
  const variants: ExtractedProductFacts["variants"] = [];
  const bySku = new Map<string, ExtractedProductFacts["variants"][number]>();
  for (const item of values(value)) {
    if (!isPlainRecord(item) || !hasProductType(item["@type"])) continue;
    const sku = factualText(item.sku) ?? factualText(item.mpn);
    const title = factualText(item.name);
    const options = extractProperties(item.additionalProperty);
    if (!sku || !title || Object.keys(options).length === 0) continue;
    const variant = { sku, title, options };
    const previous = bySku.get(sku.toLocaleLowerCase("en-US"));
    if (previous) {
      if (JSON.stringify(previous) !== JSON.stringify(variant)) {
        throw new Error(`Variant conflict for ${sku}`);
      }
      continue;
    }
    bySku.set(sku.toLocaleLowerCase("en-US"), variant);
    variants.push(variant);
  }
  return variants;
}

function variantOffers(value: unknown) {
  for (const variant of values(value)) {
    if (!isPlainRecord(variant) || !hasProductType(variant["@type"])) continue;
    const price = extractPrice(variant.offers);
    if (price) return price;
  }
  return null;
}

function variantAvailability(value: unknown) {
  for (const variant of values(value)) {
    if (!isPlainRecord(variant) || !hasProductType(variant["@type"])) continue;
    const availability = extractAvailability(variant.offers);
    if (availability !== "unknown") return availability;
  }
  return "unknown" as const;
}

function extractProduct(node: PlainRecord): ExtractedProductFacts | null {
  const brand = extractBrand(node.brand);
  const title = factualText(node.name);
  const sku = factualText(node.sku) ?? factualText(node.mpn);
  if (!brand || !title || !sku) return null;

  return {
    brand,
    title,
    sku,
    price: extractPrice(node.offers) ?? variantOffers(node.hasVariant),
    availability:
      extractAvailability(node.offers) !== "unknown"
        ? extractAvailability(node.offers)
        : variantAvailability(node.hasVariant),
    specs: extractProperties(node.additionalProperty),
    variants: extractVariants(node.hasVariant),
    remoteMedia: extractMedia(node.image),
  };
}

export function extractProductJsonLd(html: string) {
  const $ = load(html);
  const products: ExtractedProductFacts[] = [];
  const pageBudget = { nodes: 0 };

  $('script[type="application/ld+json"]').each((_index, element) => {
    const source = $(element).text();
    let parsed: unknown;
    try {
      parsed = JSON.parse(source) as unknown;
    } catch {
      return;
    }

    assertSafeKeys(parsed);
    const nodes: PlainRecord[] = [];
    collectProductNodes(parsed, nodes, pageBudget);
    for (const node of nodes) {
      const product = extractProduct(node);
      if (product) products.push(product);
    }
  });

  return products;
}
