import { load, type Cheerio, type CheerioAPI } from "cheerio";
import type { AnyNode } from "domhandler";

import { rawDiscoveredProductSchema } from "@/src/catalog/research-schema";

import { extractProductJsonLd } from "./json-ld";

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
const dangerousKeys = new Set(["__proto__", "constructor", "prototype"]);

function textOf(element: Cheerio<AnyNode>) {
  const text = element.text().replace(/\s+/gu, " ").trim();
  return text !== "" && !unavailable.test(text) ? text : null;
}

function isExcluded($: CheerioAPI, element: AnyNode) {
  return $(element).closest(excludedContainers).length > 0;
}

function mergeFact(
  facts: Record<string, string>,
  seen: Map<string, string>,
  label: string | null,
  value: string | null,
) {
  if (!label || !value) return;
  if (dangerousKeys.has(label.toLowerCase())) {
    throw new Error("Malicious specification label rejected");
  }
  const identity = label.toLocaleLowerCase("en-US");
  const previousLabel = seen.get(identity);
  if (previousLabel) {
    if (facts[previousLabel] !== value) {
      throw new Error(`Specification conflict for ${label}`);
    }
    return;
  }
  seen.set(identity, label);
  facts[label] = value;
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
  let sku: string | null = null;
  $('[itemprop="sku"]').each((_index, element) => {
    if (sku || isExcluded($, element)) return;
    sku = textOf($(element));
  });
  return sku;
}

export function parseProductPage(context: ParseProductPageContext) {
  const $ = load(context.html);
  const products = extractProductJsonLd(context.html);
  const product = products[0];
  if (!product) throw new Error("No verified Product with SKU or MPN found");

  const htmlSku = reviewedSku($);
  if (htmlSku && htmlSku !== product.sku) {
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
