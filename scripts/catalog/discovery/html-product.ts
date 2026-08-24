import { load, type Cheerio, type CheerioAPI } from "cheerio";
import type { AnyNode } from "domhandler";

import { rawDiscoveredProductSchema } from "@/src/catalog/research-schema";

import {
  addReviewedFactualProperty,
  extractProductJsonLd,
  hasProhibitedContainerSemantics,
  removeProhibitedDomSubtrees,
  type ExtractedProductFacts,
} from "./json-ld";

type ParseProductPageContext = {
  sourceId: string;
  sourceUrl: string;
  html: string;
  fetchedAt: string;
};

const specificationContainers =
  "[data-product-specifications], [data-product-specs], .product-specifications, .product-specifications-section, #product-specifications";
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
const reviewedBrandFallbacks: Readonly<Record<string, string>> = {
  lighthouse: "LIGHTHOUSE",
};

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

function explicitFeatureFact(value: string | null): [string, string] | null {
  if (!value) return null;
  if (/^water-resistant .+ material$/iu.test(value)) {
    return ["Material", value];
  }
  const compatibility = /^fits (.+)$/iu.exec(value);
  if (compatibility?.[1]) return ["Compatibility", compatibility[1]];
  return null;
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
      if (cells.eq(0).hasClass("feature-icon")) {
        const fact = explicitFeatureFact(textOf(cells.eq(1)));
        if (fact) mergeFact(facts, seen, fact[0], fact[1]);
        return;
      }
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

function reviewedProductDescriptionFacts(
  $: CheerioAPI,
  initial: Record<string, string>,
  productTitle: string,
) {
  const facts = { ...initial };
  const seen = new Map(
    Object.keys(facts).map((label) => [
      label.toLocaleLowerCase("en-US"),
      label,
    ]),
  );

  $(
    ".product-description, .product__description, .product-details, .product-info-main .product.attribute.overview, .product.attribute.description .details-text",
  ).each((_index, container) => {
    if (isExcluded($, container)) return;
    $(container)
      .find("li, p")
      .each((_itemIndex, item) => {
        if (isExcluded($, item)) return;
        const text = textOf($(item));
        if (!text) return;

        const ultraMaterial =
          /\bis made with (non-PVC materials)\b/iu.exec(text);
        const ultraFit =
          /\bcan hold (standard cards) \(([^)]+)\) up to (\d+pt) in thickness\b/iu.exec(
            text,
          );
        if (ultraMaterial?.[1] || ultraFit) {
          if (ultraMaterial?.[1]) {
            mergeFact(facts, seen, "Material", ultraMaterial[1]);
          }
          if (ultraFit?.[1] && ultraFit[2] && ultraFit[3]) {
            mergeFact(facts, seen, "Compatibility", ultraFit[1]);
            mergeFact(facts, seen, "Dimensions", ultraFit[2]);
            mergeFact(facts, seen, "Capacity", `${ultraFit[3]} thickness`);
          }
          return;
        }

        const vaultMagneticFit =
          /^for (standard-size cards up to \d+pt thickness) \((\d+(?:[.]\d+)?mm x \d+(?:[.]\d+)?mm) internal size\)$/iu.exec(
            text,
          );
        if (vaultMagneticFit?.[1] && vaultMagneticFit[2]) {
          mergeFact(facts, seen, "Compatibility", vaultMagneticFit[1]);
          mergeFact(facts, seen, "Dimensions", vaultMagneticFit[2]);
          return;
        }

        const vaultCardCompatibility =
          /\bfor all (standard size .+? cards) up to \d+pt\b/iu.exec(text);
        if (vaultCardCompatibility?.[1]) {
          mergeFact(
            facts,
            seen,
            "Compatibility",
            vaultCardCompatibility[1],
          );
          return;
        }

        const vaultArchivalMaterial =
          /^made from (.+? archival-safe PVC),/iu.exec(text);
        if (vaultArchivalMaterial?.[1]) {
          mergeFact(facts, seen, "Material", vaultArchivalMaterial[1]);
          return;
        }

        const vaultInternalDimensions =
          /^the internal dimensions are (.+?\([^)]*\))/iu.exec(text);
        if (vaultInternalDimensions?.[1]) {
          mergeFact(
            facts,
            seen,
            "Dimensions",
            vaultInternalDimensions[1],
          );
          return;
        }

        const explicitCapacity =
          /^holds?\s+(?:up to\s+)?(.+?)(?:[.]|$)/iu.exec(text);
        if (explicitCapacity?.[1]) {
          mergeFact(facts, seen, "Capacity", explicitCapacity[1]);
          const compatible = explicitCapacity[1].replace(/^\d+\s*/u, "");
          if (compatible) {
            mergeFact(facts, seen, "Compatibility", compatible);
          }
          return;
        }

        const explicitMaterial =
          /(?:^|[.]\s)(?:(?:.+?\s+)?are\s+)?(?:made|constructed) (?:of|from)\s+(.+?)(?: with |[.]|$)/iu.exec(
            text,
          );
        if (explicitMaterial?.[1]) {
          mergeFact(facts, seen, "Material", explicitMaterial[1]);
        }

        const explicitCompatibility =
          /(?:^|[.]\s)(?:sizes to fit|fits?)\s+(.+?)(?:[.]|$)/iu.exec(text);
        const explicitCompatibilityValue = explicitCompatibility?.[1]?.replace(
          /^both\s+/iu,
          "",
        );
        if (
          explicitCompatibilityValue &&
          !(
            /\bcomic\b/iu.test(productTitle) &&
            /^3-Ring binders$/iu.test(explicitCompatibilityValue)
          )
        ) {
          mergeFact(
            facts,
            seen,
            "Compatibility",
            explicitCompatibilityValue,
          );
        }
        const comicStorageFit =
          /\bfits in (most comic storage boxes)\b/iu.exec(text);
        if (comicStorageFit?.[1]) {
          mergeFact(facts, seen, "Compatibility", comicStorageFit[1]);
        }

        const explicitDimensions =
          /^(?:(?:inside|interior|outside|exterior|overall)\s+)?dimensions(?:\s*\([^)]*\))?:\s*(.+?)[.]?$/iu.exec(
            text,
          );
        if (explicitDimensions?.[1]) {
          mergeFact(facts, seen, "Dimensions", explicitDimensions[1]);
          return;
        }

        const capacity =
          /^graded card case for securely storing and transporting up to (\d+ graded card slabs)$/iu.exec(
            text,
          );
        if (capacity?.[1]) {
          mergeFact(facts, seen, "Capacity", capacity[1]);
          mergeFact(facts, seen, "Compatibility", "graded card slabs");
          return;
        }

        const material = /^made of (.+?) with /iu.exec(text);
        if (material?.[1]) {
          mergeFact(facts, seen, "Material", material[1]);
          return;
        }

        const dimensions = /^measures (.+?) and /iu.exec(text);
        if (dimensions?.[1]) {
          mergeFact(facts, seen, "Dimensions", dimensions[1]);
          return;
        }

        const cardFit = /^sized to hold (.+?) standard size cards$/iu.exec(
          text,
        );
        if (cardFit?.[1]) {
          mergeFact(facts, seen, "Dimensions", cardFit[1]);
          mergeFact(facts, seen, "Compatibility", "standard size cards");
          return;
        }

        const thickness = /^holds cards up to (\d+pt thickness)$/iu.exec(text);
        if (thickness?.[1]) {
          mergeFact(facts, seen, "Capacity", thickness[1]);
          return;
        }

        const rigidPlastic = /\btoploader is made of (rigid plastic)/iu.exec(
          text,
        );
        if (rigidPlastic?.[1]) {
          mergeFact(facts, seen, "Material", rigidPlastic[1]);
          return;
        }

        const packCapacity = /\b(\d+ per pack)\b/iu.exec(text);
        if (packCapacity?.[1]) {
          mergeFact(facts, seen, "Capacity", packCapacity[1]);
        }
        const countPack = /\b(\d+) count pack\b/iu.exec(text);
        if (countPack?.[1]) {
          mergeFact(facts, seen, "Capacity", `${countPack[1]} per pack`);
        }

        const comicFit = /^stores (.+? comics) up to (.+)$/iu.exec(text);
        if (comicFit?.[1] && comicFit[2]) {
          mergeFact(facts, seen, "Compatibility", comicFit[1]);
          mergeFact(facts, seen, "Dimensions", comicFit[2]);
          return;
        }

        const comicBookCompatibility =
          /^stores (.+? comic books)$/iu.exec(text);
        if (comicBookCompatibility?.[1]) {
          const normalizedCompatibility =
            /^(.+?) size comic books$/iu.exec(comicBookCompatibility[1])?.[1];
          mergeFact(
            facts,
            seen,
            "Compatibility",
            normalizedCompatibility
              ? `${normalizedCompatibility} comics`
              : comicBookCompatibility[1],
          );
          return;
        }

        const comicBoardFit =
          /^(.+?) comic board size (.+)$/iu.exec(text);
        const magazineBoardFit =
          /\bcomic boards?\b/iu.test(productTitle)
            ? /^(.+?) board size (.+)$/iu.exec(text)
            : null;
        const reviewedBoardFit = comicBoardFit ?? magazineBoardFit;
        if (reviewedBoardFit?.[1] && reviewedBoardFit[2]) {
          mergeFact(
            facts,
            seen,
            "Compatibility",
            `${reviewedBoardFit[1]} size comics`,
          );
          mergeFact(facts, seen, "Dimensions", reviewedBoardFit[2]);
          return;
        }

        const boardMaterial = /\b(\d+ point board)\b/iu.exec(text);
        if (
          boardMaterial?.[1] &&
          /^Life Magazine Size Comic Boards\b/iu.test(productTitle)
        ) {
          mergeFact(facts, seen, "Material", boardMaterial[1]);
        }

        const signatureFit =
          /^sized for ["“]?(.+?)["”]? size comics, sized up to (.+)$/iu.exec(
            text,
          );
        if (signatureFit?.[1] && signatureFit[2]) {
          mergeFact(
            facts,
            seen,
            "Compatibility",
            `${signatureFit[1]} size comics`,
          );
          mergeFact(facts, seen, "Dimensions", signatureFit[2]);
          return;
        }

        const signaturePack =
          /^(?:[a-z]+\s+)?\((\d+)\)\s+(.+? polypropylene) covers per pack$/iu.exec(
            text,
          );
        if (signaturePack?.[1] && signaturePack[2]) {
          mergeFact(facts, seen, "Capacity", `${signaturePack[1]} per pack`);
          mergeFact(facts, seen, "Material", signaturePack[2]);
          return;
        }

        const overallDimension =
          /^overall dimension of (.+)$/iu.exec(text);
        if (overallDimension?.[1]) {
          mergeFact(facts, seen, "Dimensions", overallDimension[1]);
          return;
        }

        const comicPreserverFit =
          /^for (comic books) measuring up to (.+)$/iu.exec(text);
        if (comicPreserverFit?.[1] && comicPreserverFit[2]) {
          mergeFact(facts, seen, "Compatibility", comicPreserverFit[1]);
          mergeFact(facts, seen, "Dimensions", comicPreserverFit[2]);
          return;
        }

        const comicPageFit =
          /\bdesigned to hold comics with (.+?) dimensions or smaller\b/iu.exec(
            text,
          );
        if (comicPageFit?.[1]) {
          mergeFact(facts, seen, "Dimensions", comicPageFit[1]);
        }

        const comicMaterial = /^high quality (.+? polypropylene)$/iu.exec(text);
        if (comicMaterial?.[1]) {
          mergeFact(facts, seen, "Material", comicMaterial[1]);
          return;
        }

        if (/^archival-safe, non-PVC materials$/iu.test(text)) {
          mergeFact(facts, seen, "Material", text);
          return;
        }

        const comicPreserverMaterial =
          /^(heavy gauge and archival safe polypropylene film)/iu.exec(text);
        if (comicPreserverMaterial?.[1]) {
          mergeFact(facts, seen, "Material", comicPreserverMaterial[1]);
          return;
        }

        if (
          !facts.Material &&
          /^acid-free\s*\/\s*no PVC$/iu.test(text)
        ) {
          mergeFact(facts, seen, "Material", text);
          return;
        }

        if (/^aluminum coin case\b/iu.test(text)) {
          mergeFact(facts, seen, "Material", "Aluminum");
          return;
        }

        if (/^leatherette coin case\b/iu.test(text)) {
          mergeFact(facts, seen, "Material", "Leatherette");
          return;
        }

        const coinCapacity =
          /^coin case .+? for (\d+) (2x2) (?:['"]\s*)*coinholders\./iu.exec(
            text,
          );
        if (coinCapacity?.[1] && coinCapacity[2]) {
          mergeFact(facts, seen, "Capacity", `${coinCapacity[1]} coin holders`);
          mergeFact(
            facts,
            seen,
            "Compatibility",
            `${coinCapacity[2]} coin holders`,
          );
          return;
        }

        const presidioCapacity =
          /\bholds up to\s*(\d+) (QUADRUM snaplocks or 2x2 coin flips)\./iu.exec(
            text,
          );
        if (presidioCapacity?.[1] && presidioCapacity[2]) {
          mergeFact(
            facts,
            seen,
            "Capacity",
            `${presidioCapacity[1]} coin holders`,
          );
          mergeFact(facts, seen, "Compatibility", presidioCapacity[2]);
          return;
        }

        const labeledDimensions = /^dimensions \([^)]*\): (.+?)[.]?$/iu.exec(
          text,
        );
        if (labeledDimensions?.[1]) {
          mergeFact(facts, seen, "Dimensions", labeledDimensions[1]);
          return;
        }

        const plainDimensions = /^dimensions: (.+?)[.]?$/iu.exec(text);
        if (plainDimensions?.[1]) {
          mergeFact(facts, seen, "Dimensions", plainDimensions[1]);
        }
      });
  });

  $(".product-info-main .web_package_title").each((_index, element) => {
    if (isExcluded($, element)) return;
    const match = /^(\d+)\s+(.+?)\s+per pack$/iu.exec(
      textOf($(element)) ?? "",
    );
    if (match?.[1] && match[2]) {
      mergeFact(facts, seen, "Capacity", `${match[1]} ${match[2]}`);
    }
  });
  $('input[name="Pack Size"][checked]').each((_index, element) => {
    if (isExcluded($, element)) return;
    const value = $(element).attr("value")?.trim();
    if (/^\d+\s+Pack$/iu.test(value ?? "")) {
      mergeFact(facts, seen, "Capacity", value ?? null);
    }
  });
  const titleCount = /\((\d+)ct\)/iu.exec(productTitle)?.[1];
  if (titleCount && !facts.Capacity) {
    mergeFact(facts, seen, "Capacity", `${titleCount} per pack`);
  }
  return facts;
}

function reviewedLighthouseFacts(
  $: CheerioAPI,
  title: string,
  initial: Record<string, string>,
) {
  const facts = { ...initial };
  const seen = new Map(
    Object.keys(facts).map((label) => [
      label.toLocaleLowerCase("en-US"),
      label,
    ]),
  );
  const description =
    textOf($("#product-descriptions").first()) ??
    textOf($(".product-description").first());
  if (!description) return facts;

  const material =
    /\b(clear hard pvc film|rigid,?\s+unplastici[sz]ed vinyl|leatherette|genuine wood|wooden trays?|aluminum|(?:durable,?\s+)?(?:crystal-clear,?\s+)?scratch-resistant plastic|card stock|soft specialty film|eva foam|acrylic)\b/iu.exec(
      description,
    )?.[1];
  if (material && !facts.Material) {
    mergeFact(facts, seen, "Material", material);
  }

  const dimensionLabel =
    /(?:overall size|dimensions|capsule size|size of sheets|compartment size(?:\s*\([^)]*\))?):\s*/iu;
  const dimensionStart = dimensionLabel.exec(description);
  if (dimensionStart) {
    const remainder = description.slice(
      dimensionStart.index + dimensionStart[0].length,
    );
    const dimensions =
      /^(.{1,100}?\([^)]*(?:mm|cm)[^)]*\))/iu.exec(remainder)?.[1] ??
      /^([0-9][0-9 ./x×-]{1,80}(?:in\b|"))/iu.exec(remainder)?.[1];
    if (dimensions) {
      mergeFact(
        facts,
        seen,
        "Dimensions",
        dimensions.replace(/[.]$/u, "").trim(),
      );
    }
  }
  if (!facts.Dimensions) {
    const titleDimensions =
      /\b(\d+(?:[.]\d+)?\s*x\s*\d+(?:[.]\d+)?\s*(?:mm\b|in\b|"))/iu.exec(
        title,
      )?.[1];
    if (titleDimensions) {
      mergeFact(facts, seen, "Dimensions", titleDimensions.replace(/\s+/gu, ""));
      facts.Dimensions = facts.Dimensions.replace(/in$/iu, " in");
    }
  }

  const specialCapacity =
    /\bholds\s+(\d+)\s+MB(?:\s+or\s+\d+\s+MBXL)?\s+coin boxes\b/iu.exec(
      description,
    ) ??
    /\b(?:for\s+)?up to\s+(\d+)\s+(QUADRUM snaplocks)\b/iu.exec(
      description,
    ) ??
    /\beach holds\s+(\d+)\s+(slabs)\b/iu.exec(description) ??
    /\bcoin sheets[^.]{0,20}\bfor up to\s+(\d+)\s+[\s\S]{0,40}?\b(holders)\b/iu.exec(
      description,
    );
  if (specialCapacity?.[1]) {
    const unit = /MB(?:\s+or\s+\d+\s+MBXL)?\s+coin boxes/iu.test(
      specialCapacity[0],
    )
      ? "coin boxes"
      : specialCapacity[2];
    if (unit) {
      mergeFact(facts, seen, "Capacity", `${specialCapacity[1]} ${unit}`);
    }
  }

  const capacity =
    /\b(?:up to|for)\s*(\d+)\s+(certified coin slabs?|coin flips?|coin holders?|coins?|slabs?)/iu.exec(
      `${title}. ${description}`,
    );
  if (!facts.Capacity && capacity?.[1] && capacity[2]) {
    mergeFact(
      facts,
      seen,
      "Capacity",
      `${capacity[1]} ${capacity[2].toLocaleLowerCase("en-US")}`,
    );
  } else if (!facts.Capacity) {
    const pack =
      /\b(?:pack|packs) of\s+(\d+)\b/iu.exec(description) ??
      /\bincluding\s+(\d+)\s+(?:numis\s+)?sheets?\b/iu.exec(description) ??
      /\bwith\s+(\d+)\s+(?:different\s+)?(?:optima\s+)?(?:coin\s+)?sheets?\b/iu.exec(
        title,
      );
    if (pack?.[1]) {
      const unit = /\bcapsules?\b/iu.test(title)
        ? "capsules"
        : /\bflips?\b/iu.test(title)
          ? "flips"
          : "sheets";
      mergeFact(facts, seen, "Capacity", `${pack[1]} ${unit}`);
    } else if (/\bsingle coin box\b/iu.test(title)) {
      mergeFact(facts, seen, "Capacity", "1 coin");
    }
  }

  if (
    !facts.Compatibility &&
    /\bcoin(?:s| flips?| holders?| capsules?| slabs?)?\b/iu.test(
      `${title}. ${description}`,
    )
  ) {
    mergeFact(facts, seen, "Compatibility", "coins");
  } else if (
    !facts.Compatibility &&
    (/\bstamps?\b/iu.test(title) ||
      (/\bstockbooks?\b/iu.test(title) &&
        /\bstamps?\b/iu.test(description)))
  ) {
    mergeFact(facts, seen, "Compatibility", "stamps");
  }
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
  const amountText =
    exactMeta($, 'meta[property="og:product:price:amount"]') ??
    exactMeta($, 'meta[property="product:price:amount"]');
  const currency =
    exactMeta($, 'meta[property="product:price:currency"]') ??
    exactMeta($, 'meta[property="og:product:price:currency"]');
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
    const sku = $(element).attr("content")?.trim() || textOf($(element));
    if (sku) skus.set(sku.toLocaleLowerCase("en-US"), sku);
  });
  if (skus.size > 1) throw new Error("Conflicting reviewed product SKU");
  return [...skus.values()][0] ?? null;
}

function exactUsdTextPrice(value: string | null) {
  if (!value) return null;
  const match = /^\$(\d+)(?:\.(\d{2}))?$/u.exec(value.trim());
  if (!match?.[1]) return null;
  const amount = Number(match[1]) * 100 + Number(match[2] ?? "0");
  return Number.isSafeInteger(amount)
    ? { amount, currency: "USD" as const }
    : null;
}

function reviewedBcwProduct($: CheerioAPI): ExtractedProductFacts | null {
  const root = $(".product-info-main").first();
  const rootNode = root.get(0);
  if (!rootNode || isExcluded($, rootNode)) return null;
  const title = textOf(root.find('[itemprop="name"]').first());
  const sku = reviewedSku($);
  const brand = textOf(root.find(".brands-link .review_sub_title").first());
  if (!title || !sku || brand?.toLocaleLowerCase("en-US") !== "bcw") {
    return null;
  }

  const image = $(".product.media .gallery-placeholder__image")
    .first()
    .attr("src")
    ?.trim();
  const remoteMedia =
    image && /^https:\/\/www\.bcwsupplies\.com\//u.test(image)
      ? [{ url: image, width: null, height: null }]
      : [];

  return {
    brand,
    title,
    sku,
    price: exactUsdTextPrice(textOf(root.find(".price-box .custom_price").first())),
    availability: root.find(".stock.available").length > 0 ? "in-stock" : "unknown",
    specs: {},
    variants: [],
    remoteMedia,
  };
}

function reviewedSlabmagsProduct(
  $: CheerioAPI,
): ExtractedProductFacts | null {
  const rawTitle = exactMeta($, 'meta[property="og:title"]');
  const title = rawTitle?.replace(/\s+-\s+Slabmags$/u, "").trim();
  const skuText = textOf($("variant-sku").first());
  const sku = /^SKU:\s*(\S+)$/u.exec(skuText ?? "")?.[1];
  const image = exactMeta($, 'meta[property="og:image"]');
  if (!title || !sku) return null;

  return {
    brand: "Slabmags",
    title,
    sku,
    price: usdMetaPrice($),
    availability: "unknown",
    specs: {},
    variants: [],
    remoteMedia:
      image && /^https:\/\/slabmags\.com\//u.test(image)
        ? [{ url: image, width: null, height: null }]
        : [],
  };
}

function reviewedSlabmagsFacts(
  $: CheerioAPI,
  title: string,
  initial: Record<string, string>,
) {
  const facts = { ...initial };
  const seen = new Map(
    Object.keys(facts).map((label) => [
      label.toLocaleLowerCase("en-US"),
      label,
    ]),
  );
  const description = $(".product-info__description").first().clone();
  description.find("br").replaceWith("\n");
  const lines = description
    .text()
    .split(/\n|•/u)
    .map((line) => line.replace(/\s+/gu, " ").trim())
    .filter(Boolean);

  const material = lines.find((line) => /^Aluminum Alloy Frame$/iu.test(line));
  if (material) mergeFact(facts, seen, "Material", material);

  const dimensions = lines.find((line) =>
    /^\d+(?:[.]\d+)? L x \d+(?:[.]\d+)? W x \d+(?:[.]\d+)? H inch$/iu.test(
      line,
    ),
  );
  if (dimensions) mergeFact(facts, seen, "Dimensions", dimensions);

  const slabType = /\b(BGS|PSA|SGC|TAG|CGC|CSG)\b/u.exec(title)?.[1];
  const thickness = lines
    .map((line) =>
      /^Compatible card thickness:\s*(\d+(?:[.]\d+)?mm) Size And Under$/iu.exec(
        line,
      ),
    )
    .find((match) => match?.[1])?.[1];
  if (slabType && thickness) {
    mergeFact(
      facts,
      seen,
      "Compatibility",
      `${slabType} graded card slabs up to ${thickness} thickness`,
    );
  }
  if (
    slabType &&
    /\bSlabmags Case\b/iu.test(title) &&
    lines.some((line) => /^1 Slabmags®? Case$/iu.test(line))
  ) {
    mergeFact(facts, seen, "Capacity", "1 graded card slab");
  }
  return facts;
}

export function parseProductPage(context: ParseProductPageContext) {
  const $ = load(context.html);
  const reviewedSourceProduct =
    context.sourceId === "bcw"
      ? reviewedBcwProduct($)
      : context.sourceId === "slabmags"
        ? reviewedSlabmagsProduct($)
        : null;
  removeProhibitedDomSubtrees($);
  const products = extractProductJsonLd($.html(), {
    reviewedBrandFallback: reviewedBrandFallbacks[context.sourceId],
  });
  if (
    products.length === 0 &&
    (context.sourceId === "bcw" || context.sourceId === "slabmags")
  ) {
    if (reviewedSourceProduct) products.push(reviewedSourceProduct);
  }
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

  const reviewedSpecs = reviewedProductDescriptionFacts(
    $,
    reviewedSpecifications($, product.specs),
    product.title,
  );

  return rawDiscoveredProductSchema.parse({
    sourceId: context.sourceId,
    sourceUrl: context.sourceUrl,
    brand: product.brand,
    title: product.title,
    sku: htmlSku ?? product.sku,
    price: product.price ?? usdMetaPrice($),
    availability: product.availability,
    description: "",
    specs:
      context.sourceId === "lighthouse"
        ? reviewedLighthouseFacts($, product.title, reviewedSpecs)
        : context.sourceId === "slabmags"
          ? reviewedSlabmagsFacts($, product.title, reviewedSpecs)
          : reviewedSpecs,
    variants: product.variants,
    remoteMedia: product.remoteMedia,
    fetchedAt: context.fetchedAt,
  });
}
