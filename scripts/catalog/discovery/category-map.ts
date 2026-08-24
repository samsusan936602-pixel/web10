import type { ProductCategory } from "@/src/catalog/product-schema";

export type CategoryClassification =
  | { category: ProductCategory }
  | { category: null; reason: "not-strongly-related" };

type CategoryRule = {
  category: ProductCategory;
  productTypeTerms: readonly string[];
  compatibilityTerms: readonly string[];
};

export const prohibitedProductTerms: readonly string[] = [
  "apparel",
  "blind bag",
  "blind bags",
  "blind box",
  "blind boxes",
  "booster",
  "boosters",
  "break",
  "breaks",
  "card pack",
  "card packs",
  "deck box",
  "deck boxes",
  "deckbox",
  "dice",
  "digimon",
  "disney",
  "dragon ball",
  "flesh and blood",
  "funko",
  "hoodie",
  "hoodies",
  "licensed",
  "lorcana",
  "magazine",
  "magazines",
  "magic the gathering",
  "marvel",
  "mtg",
  "mystery",
  "one piece",
  "pack holder",
  "pack holders",
  "phone",
  "phones",
  "photo",
  "photos",
  "playmat",
  "playmats",
  "pokemon",
  "poster",
  "posters",
  "raffle",
  "raffles",
  "random",
  "record",
  "records",
  "sealed pack",
  "sealed packs",
  "shirt",
  "shirts",
  "star wars",
  "tablet",
  "tablets",
  "weiss schwarz",
  "yu gi oh",
  "yugioh",
];

export const categoryRules: readonly CategoryRule[] = [
  {
    category: "card-protection",
    productTypeTerms: [
      "soft sleeve",
      "soft sleeves",
      "card sleeve",
      "card sleeves",
      "penny sleeve",
      "penny sleeves",
      "top loader",
      "top loaders",
      "toploader",
      "toploaders",
      "magnetic holder",
      "magnetic holders",
      "one touch holder",
      "one touch holders",
    ],
    compatibilityTerms: [
      "trading card",
      "trading cards",
      "standard card",
      "standard cards",
      "standard size card",
      "standard size cards",
      "sports card",
      "sports cards",
      "tall card",
      "tall cards",
    ],
  },
  {
    category: "graded-storage",
    productTypeTerms: [
      "slab box",
      "slab boxes",
      "slab case",
      "slab cases",
      "slabmags case",
      "slabmags cases",
      "slab stand",
      "slab stands",
      "slab bumper",
      "slab bumpers",
      "graded card box",
      "graded card boxes",
      "graded card case",
      "graded card cases",
      "graded card stand",
      "graded card stands",
      "graded card bumper",
      "graded card bumpers",
      "graded card sleeve",
      "graded card sleeves",
      "graded card page",
      "graded card pages",
      "graded card frame",
      "graded card frames",
      "graded card bin",
      "graded card bins",
      "graded card catalog",
      "graded card catalogs",
      "graded latch case",
      "graded latch cases",
      "slab page",
      "slab pages",
      "pocket page",
      "pocket pages",
    ],
    compatibilityTerms: [
      "graded slab",
      "graded slabs",
      "graded card",
      "graded cards",
      "psa slab",
      "psa slabs",
      "bgs slab",
      "bgs slabs",
      "bgs graded card slab",
      "bgs graded card slabs",
      "psa graded card slab",
      "psa graded card slabs",
      "sgc slab",
      "sgc slabs",
    ],
  },
  {
    category: "binder-systems",
    productTypeTerms: [
      "pocket binder",
      "pocket binders",
      "zip binder",
      "zip binders",
      "card binder",
      "card binders",
      "toploader binder",
      "toploader binders",
      "top loader binder",
      "top loader binders",
    ],
    compatibilityTerms: [
      "trading card",
      "trading cards",
      "standard card",
      "standard cards",
      "standard size gaming card",
      "standard size gaming cards",
      "card pocket",
      "card pockets",
      "toploader",
      "toploaders",
      "top loader",
      "top loaders",
    ],
  },
  {
    category: "comic-protection",
    productTypeTerms: [
      "comic bag",
      "comic bags",
      "comic book bag",
      "comic book bags",
      "comic board",
      "comic boards",
      "comic book board",
      "comic book boards",
      "comic holder",
      "comic holders",
      "comic book holder",
      "comic book holders",
      "comic preserver",
      "comic preservers",
      "comic divider",
      "comic dividers",
      "comic page",
      "comic pages",
      "comic storage box",
      "comic storage boxes",
      "comic book storage box",
      "comic book storage boxes",
      "comic mylar bag",
      "comic mylar bags",
      "comic book mylar bag",
      "comic book mylar bags",
      "comic bin",
      "comic bins",
      "comic book bin",
      "comic book bins",
    ],
    compatibilityTerms: ["comic", "comics", "comic book", "comic books"],
  },
  {
    category: "coin-stamp-storage",
    productTypeTerms: [
      "coin album",
      "coin albums",
      "coin capsule",
      "coin capsules",
      "coin case",
      "coin cases",
      "coin box",
      "coin boxes",
      "coin holder",
      "coin holders",
      "coin page",
      "coin pages",
      "coin sheet",
      "coin sheets",
      "coin flip",
      "coin flips",
      "coin pocket",
      "coin pockets",
      "coin showcase",
      "coin showcases",
      "album coins",
      "box for certified coin slab",
      "box for certified coin slabs",
      "stamp box",
      "stamp boxes",
      "stamp album",
      "stamp albums",
      "stamp holder",
      "stamp holders",
      "stamp mount",
      "stamp mounts",
      "stamp page",
      "stamp pages",
      "stamp stockbook",
      "stamp stockbooks",
      "stockbook",
      "stockbooks",
    ],
    compatibilityTerms: ["coin", "coins", "stamp", "stamps"],
  },
];

export function semanticTokens(value: string): string[] {
  return (
    value
      .normalize("NFD")
      .replace(/\p{M}+/gu, "")
      .replace(/([A-Z]+)([A-Z][a-z])/gu, "$1 $2")
      .replace(/([a-z0-9])([A-Z])/gu, "$1 $2")
      .toLowerCase()
      .match(/[a-z0-9]+/gu) ?? []
  );
}

export function includesTokenSequence(
  tokens: readonly string[],
  sequence: readonly string[],
): boolean {
  if (sequence.length === 0) return false;
  outer: for (
    let start = 0;
    start + sequence.length <= tokens.length;
    start += 1
  ) {
    for (let offset = 0; offset < sequence.length; offset += 1) {
      if (tokens[start + offset] !== sequence[offset]) continue outer;
    }
    return true;
  }
  return false;
}

function includesTerm(tokens: readonly string[], term: string): boolean {
  return includesTokenSequence(tokens, term.split(" "));
}

export function findProhibitedProductTerm(
  texts: readonly string[],
): string | null {
  const hasReviewedMagazineComicSupply = texts.some((text) => {
    const tokens = semanticTokens(text);
    return (
      (includesTokenSequence(tokens, ["magazine", "size", "comic"]) ||
        includesTokenSequence(tokens, [
          "magazine",
          "size",
          "resealable",
          "comic",
        ])) &&
      (tokens.includes("bags") || tokens.includes("boards"))
    );
  });
  for (const text of texts) {
    const tokens = semanticTokens(text);
    for (const term of prohibitedProductTerms) {
      if (
        (term === "magazine" || term === "magazines") &&
        hasReviewedMagazineComicSupply
      ) {
        continue;
      }
      if (includesTerm(tokens, term)) return term;
    }
  }
  return null;
}

export const prohibitedCompatibilityTokens: readonly string[] = [
  "pack",
  "packs",
];

export function findProhibitedCompatibilityTerm(
  texts: readonly string[],
): string | null {
  for (const text of texts) {
    const tokens = new Set(semanticTokens(text));
    for (const term of prohibitedCompatibilityTokens) {
      if (tokens.has(term)) return term;
    }
  }
  return null;
}

export function classifyResearchCategory(input: {
  title: string;
  evidence: readonly string[];
}): CategoryClassification {
  const titleTokens = semanticTokens(input.title);
  const evidenceTokens = input.evidence.map((text) => semanticTokens(text));

  const matches: ProductCategory[] = [];
  for (const rule of categoryRules) {
    const typeMatch = rule.productTypeTerms.some((term) =>
      includesTerm(titleTokens, term),
    );
    if (!typeMatch) continue;
    const evidenceMatch = rule.compatibilityTerms.some((term) =>
      evidenceTokens.some((tokens) => includesTerm(tokens, term)),
    );
    if (evidenceMatch) matches.push(rule.category);
  }

  if (matches.length !== 1) {
    return { category: null, reason: "not-strongly-related" };
  }
  return { category: matches[0] as ProductCategory };
}
