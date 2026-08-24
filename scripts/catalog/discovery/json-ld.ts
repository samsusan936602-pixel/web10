import { load, type CheerioAPI } from "cheerio";
import type { AnyNode } from "domhandler";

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
const prohibitedFactLabelTokens = new Set([
  "customer",
  "description",
  "faq",
  "faqs",
  "marketing",
  "photo",
  "photos",
  "rating",
  "ratings",
  "recommendation",
  "recommendations",
  "review",
  "reviews",
  "story",
  "testimonial",
  "testimonials",
]);
const prohibitedContainerTokens = new Set([
  "crosssell",
  "crosssells",
  "faq",
  "faqs",
  "photo",
  "photos",
  "rating",
  "ratings",
  "rec",
  "recommendation",
  "recommendations",
  "recommended",
  "recs",
  "review",
  "reviews",
  "testimonial",
  "testimonials",
  "ugc",
  "upsell",
  "upsells",
  "usercontent",
]);
const prohibitedContainerTokenPrefixes = [
  "crosssell",
  "faq",
  "rating",
  "recommendation",
  "review",
  "testimonial",
  "ugc",
  "upsell",
];
const factualLabelAliases = new Map<string, string>([
  ["dimension", "Dimensions"],
  ["dimensions", "Dimensions"],
  ["overall dimensions", "Dimensions"],
  ["product dimension", "Dimensions"],
  ["product dimensions", "Dimensions"],
  ["width", "Width"],
  ["product width", "Width"],
  ["height", "Height"],
  ["product height", "Height"],
  ["depth", "Depth"],
  ["product depth", "Depth"],
  ["thickness", "Thickness"],
  ["product thickness", "Thickness"],
  ["size", "Size"],
  ["product size", "Size"],
  ["material", "Material"],
  ["materials", "Material"],
  ["product material", "Material"],
  ["product materials", "Material"],
  ["capacity", "Capacity"],
  ["card capacity", "Capacity"],
  ["storage capacity", "Capacity"],
  ["count", "Count"],
  ["item count", "Count"],
  ["piece count", "Count"],
  ["pack count", "Pack quantity"],
  ["pack qty", "Pack quantity"],
  ["pack quantity", "Pack quantity"],
  ["quantity per pack", "Pack quantity"],
  ["units per pack", "Pack quantity"],
  ["compatibility", "Compatibility"],
  ["compatible with", "Compatibility"],
  ["card compatibility", "Compatibility"],
  ["fit", "Compatibility"],
  ["fits", "Compatibility"],
  ["card type", "Card type"],
  ["card types", "Card type"],
  ["finish", "Finish"],
  ["surface finish", "Finish"],
  ["color", "Color"],
  ["colour", "Color"],
  ["uv", "UV protection"],
  ["uv blocking", "UV protection"],
  ["uv protection", "UV protection"],
  ["uv resistance", "UV protection"],
  ["uv resistant", "UV protection"],
]);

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

function semanticTokens(value: string) {
  return (
    value
      .replace(/([A-Z]+)([A-Z][a-z])/gu, "$1 $2")
      .replace(/([a-z0-9])([A-Z])/gu, "$1 $2")
      .toLowerCase()
      .match(/[a-z0-9]+/gu) ?? []
  );
}

function normalizedSemanticText(value: string) {
  return semanticTokens(value).join(" ");
}

const pageRootTagNames = new Set(["html", "head", "body"]);

export function hasProhibitedContainerSemantics(element: AnyNode) {
  if (!("attribs" in element) || !element.attribs) return false;
  if (
    "tagName" in element &&
    typeof element.tagName === "string" &&
    pageRootTagNames.has(element.tagName.toLowerCase())
  ) {
    return false;
  }
  const semanticValues: string[] = [];
  for (const [name, value] of Object.entries(element.attribs)) {
    if (name === "class" || name === "id" || name.startsWith("data-")) {
      semanticValues.push(name, value);
    }
  }
  const tokens = semanticTokens(semanticValues.join(" "));
  const tokenSet = new Set(tokens);
  return (
    tokens.some(
      (token) =>
        prohibitedContainerTokens.has(token) ||
        prohibitedContainerTokenPrefixes.some((prefix) =>
          token.startsWith(prefix),
        ),
    ) ||
    (tokenSet.has("cross") &&
      (tokenSet.has("sell") || tokenSet.has("sells"))) ||
    ((tokenSet.has("related") || tokenSet.has("similar")) &&
      (tokenSet.has("product") || tokenSet.has("products"))) ||
    (tokenSet.has("customer") &&
      (tokenSet.has("photo") ||
        tokenSet.has("photos") ||
        tokenSet.has("review") ||
        tokenSet.has("reviews"))) ||
    (tokenSet.has("user") && tokenSet.has("content"))
  );
}

export function removeProhibitedDomSubtrees($: CheerioAPI) {
  const prohibited: AnyNode[] = [];
  $("*").each((_index, element) => {
    if (hasProhibitedContainerSemantics(element)) prohibited.push(element);
  });
  for (const element of prohibited) $(element).remove();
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
  if (hasProductGroupType(value["@type"])) {
    if ("hasVariant" in value) {
      collectProductNodes(value.hasVariant, output, budget, depth + 1);
    }
    if ("sku" in value || "mpn" in value) {
      output.push(value);
    }
  }
}

function values(value: unknown) {
  return Array.isArray(value) ? value : value === undefined ? [] : [value];
}

function normalizedFactualLabel(value: unknown) {
  const label = factualText(value);
  if (!label) throw new Error("Verified factual label required");
  const tokens = semanticTokens(label);
  if (tokens.some((token) => prohibitedFactLabelTokens.has(token))) {
    throw new Error(`Prohibited factual label: ${label}`);
  }
  const canonical = factualLabelAliases.get(normalizedSemanticText(label));
  if (!canonical) throw new Error(`Unsupported factual label: ${label}`);
  return canonical;
}

function boundedFactualValue(label: string, value: unknown) {
  const fact = factualText(value);
  if (!fact) throw new Error(`Verified factual value required for ${label}`);
  const tokens = semanticTokens(fact);
  if (label === "UV protection") {
    const uvMatch =
      /^(?:yes|no|none|uv[ -]?(?:blocking|protected|protection|resistance|resistant)|(\d{1,3}(?:\.\d+)?)% (?:uv )?(?:blocking|protection|resistance))$/iu.exec(
        fact,
      );
    if (!uvMatch || (uvMatch[1] !== undefined && Number(uvMatch[1]) > 100)) {
      throw new Error("Explicit factual UV value required");
    }
  }
  if (
    fact.length > 160 ||
    tokens.length > 20 ||
    /https?:\/\//iu.test(fact) ||
    tokens.some((token) =>
      [
        "amazing",
        "best",
        "exclusive",
        "guarantee",
        "guaranteed",
        "innovative",
        "love",
        "loved",
        "marketing",
        "perfect",
        "premium",
        "superior",
        "ultimate",
      ].includes(token),
    )
  ) {
    throw new Error(`Unbounded factual value for ${label}`);
  }
  return fact;
}

export function addReviewedFactualProperty(
  record: Record<string, string>,
  seenLabels: Map<string, string>,
  labelValue: unknown,
  factValue: unknown,
) {
  const label = normalizedFactualLabel(labelValue);
  const value = boundedFactualValue(label, factValue);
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
    addReviewedFactualProperty(record, seen, property.name, property.value);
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

function extractProduct(
  node: PlainRecord,
  reviewedBrandFallback?: string,
): ExtractedProductFacts | null {
  const brand =
    extractBrand(node.brand) ?? factualText(reviewedBrandFallback);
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

export function extractProductJsonLd(
  html: string,
  options: { reviewedBrandFallback?: string } = {},
) {
  const $ = load(html);
  removeProhibitedDomSubtrees($);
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
      const product = extractProduct(node, options.reviewedBrandFallback);
      if (product) products.push(product);
    }
  });

  return products;
}
