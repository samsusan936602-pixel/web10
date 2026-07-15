import { load, type Cheerio, type CheerioAPI } from "cheerio";
import type { AnyNode } from "domhandler";

import { rawDiscoveredProductSchema } from "@/src/catalog/research-schema";

import {
  addReviewedFactualProperty,
  extractProductJsonLd,
  hasProhibitedContainerSemantics,
  removeProhibitedDomSubtrees,
} from "./json-ld";

type ParseProductPageContext = {
  sourceId: string;
  sourceUrl: string;
  html: string;
  fetchedAt: string;
};

const specificationContainers =
  "[data-product-specifications], [data-product-specs], .product-specifications, #product-specifications";
const excludedContainers = [
  ".review",
  ".reviews",
  "[data-review]",
  "[data-reviews]",
  ".ugc",
  "[data-ugc]",
  ".recommendation",
  ".recommendations",
  "[data-recommendation]",
  "[data-recommendations]",
  ".customer-photo",
  ".customer-photos",
  "[data-customer-photo]",
  "[data-customer-photos]",
].join(", ");
const unavailable =
  /^(?:unknown|n\/?a|not available|tbd|to be determined|unspecified|pending)$/iu;

function textOf(element: Cheerio<AnyNode>) {
  const text = element.text().replace(/\s+/gu, " ").trim();
  return text !== "" && !unavailable.test(text) ? text : null;
}

function isExcluded($: CheerioAPI, element: AnyNode) {
  if ($(element).closest(excludedContainers).length > 0) return true;
  let current: AnyNode | null = element;
  while (current) {
    if (hasProhibitedContainerSemantics(current)) return true;
    current = current.parent;
  }
  return false;
}

function mergeFact(
  facts: Record<string, string>,
  seen: Map<string, string>,
  label: string | null,
  value: string | null,
) {
  if (!label || !value) return;
  addReviewedFactualProperty(facts, seen, label, value);
}

function reviewedSpecifications(
  $: CheerioAPI,
  initial: Record<string, string>,
) {
  const facts = { ...initial };
  const seen = new Map(
    Object.keys(facts).map((label) => [
      label.toLocaleLowerCase("en-US"),
      label,
    ]),
  );

  $(specificationContainers).each((_index, container) => {
    if (isExcluded($, container)) return;
    const root = $(container);

    root.find("tr").each((_rowIndex, row) => {
      if (isExcluded($, row)) return;
      const cells = $(row).children("th, td");
      if (cells.length < 2) return;
      mergeFact(facts, seen, textOf(cells.eq(0)), textOf(cells.eq(1)));
    });

    root.find("dt").each((_termIndex, term) => {
      if (isExcluded($, term)) return;
      const value = $(term).next("dd");
      mergeFact(facts, seen, textOf($(term)), textOf(value));
    });

    root.children("div").each((_rowIndex, row) => {
      if (isExcluded($, row) || $(row).find("tr, dt, dd").length > 0) return;
      const cells = $(row).children();
      if (cells.length !== 2) return;
      mergeFact(facts, seen, textOf(cells.eq(0)), textOf(cells.eq(1)));
    });
  });
  return facts;
}

function exactMeta($: CheerioAPI, selector: string) {
  const element = $(selector).first();
  const node = element.get(0);
  if (!node || isExcluded($, node)) return null;
  const content = element.attr("content");
  return content?.trim() || null;
}

function usdMetaPrice($: CheerioAPI) {
  const amountText = exactMeta($, 'meta[property="og:product:price:amount"]');
  const currency = exactMeta($, 'meta[property="product:price:currency"]');
  if (
    currency !== "USD" ||
    !amountText ||
    !/^\d+(?:\.\d{1,2})?$/u.test(amountText)
  ) {
    return null;
  }
  const [whole, decimal = ""] = amountText.split(".");
  const amount = Number(whole) * 100 + Number(decimal.padEnd(2, "0"));
  return Number.isSafeInteger(amount) && amount >= 0
    ? { amount, currency: "USD" as const }
    : null;
}

function reviewedSku($: CheerioAPI) {
  const skus = new Map<string, string>();
  $('[itemprop="sku"]').each((_index, element) => {
    if (isExcluded($, element)) return;
    const sku = textOf($(element));
    if (sku) skus.set(sku.toLocaleLowerCase("en-US"), sku);
  });
  if (skus.size > 1) throw new Error("Conflicting reviewed product SKU");
  return [...skus.values()][0] ?? null;
}

export function parseProductPage(context: ParseProductPageContext) {
  const $ = load(context.html);
  removeProhibitedDomSubtrees($);
  const products = extractProductJsonLd($.html());
  const productIdentities = new Set(
    products.map((candidate) =>
      [candidate.brand, candidate.sku, candidate.title]
        .map((value) => value.toLocaleLowerCase("en-US"))
        .join("\u0000"),
    ),
  );
  if (productIdentities.size > 1) {
    throw new Error("Multiple distinct Product identities found");
  }
  const product = products[0];
  if (!product) throw new Error("No verified Product with SKU or MPN found");
  const canonical = JSON.stringify(product);
  if (products.some((candidate) => JSON.stringify(candidate) !== canonical)) {
    throw new Error("Conflicting Product facts for the same identity");
  }

  const htmlSku = reviewedSku($);
  if (
    htmlSku &&
    htmlSku.toLocaleLowerCase("en-US") !==
      product.sku.toLocaleLowerCase("en-US")
  ) {
    throw new Error("Conflicting reviewed product SKU");
  }

  return rawDiscoveredProductSchema.parse({
    sourceId: context.sourceId,
    sourceUrl: context.sourceUrl,
    brand: product.brand,
    title: product.title,
    sku: htmlSku ?? product.sku,
    price: product.price ?? usdMetaPrice($),
    availability: product.availability,
    description: "",
    specs: reviewedSpecifications($, product.specs),
    variants: product.variants,
    remoteMedia: product.remoteMedia,
    fetchedAt: context.fetchedAt,
  });
}
