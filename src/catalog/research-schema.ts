import { z } from "zod";

import { categorySchema } from "./product-schema";

const unavailableValues = new Set([
  "unknown",
  "n/a",
  "not available",
  "tbd",
  "to be determined",
  "unspecified",
  "pending",
]);

const sourceIdSchema = z
  .string()
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase kebab-case id");

const knownValueSchema = z
  .string()
  .trim()
  .min(1)
  .refine((value) => !unavailableValues.has(value.toLowerCase()), {
    message: "A verified value is required",
  });

const httpsUrlSchema = z.url().superRefine((value, context) => {
  const url = new URL(value);

  if (url.protocol !== "https:") {
    context.addIssue({ code: "custom", message: "HTTPS is required" });
  }

  if (url.username || url.password) {
    context.addIssue({
      code: "custom",
      message: "URL credentials are not allowed",
    });
  }
});

const httpsOriginSchema = httpsUrlSchema.superRefine((value, context) => {
  const url = new URL(value);

  if (value !== url.origin) {
    context.addIssue({
      code: "custom",
      message:
        "Origin must not contain a path, query, fragment, or trailing slash",
    });
  }
});

const deniedProductPathSegmentTokens = [
  "account",
  "accounts",
  "admin",
  "ajax",
  "api",
  "assets",
  "basket",
  "cart",
  "cdn",
  "cdn-cgi",
  "checkout",
  "customer",
  "customer-photos",
  "customers",
  "graphql",
  "login",
  "logout",
  "orders",
  "recommendation",
  "recommendations",
  "recommended",
  "register",
  "review",
  "reviews",
  "search",
  "static",
  "ugc",
  "user-content",
  "wishlist",
  "wp-json",
  "_next",
] as const;

const deniedRouteChallengeSuffixes = [
  "-action",
  "_action",
  "~action",
  ".action",
  ";action",
  "2",
  "v2",
  "add",
  "assets",
  "clear",
  "complete",
  "feed",
  "files",
  "futureaction",
  "list",
  "login",
  "panel",
  "profile",
  "remove",
  "results",
  "settings",
  "shop",
  "success",
] as const;

const prohibitedCatalogCandidateTokenPrefixes = [
  "phone",
  "tablet",
  "photo",
  "record",
  "poster",
  "magazine",
  "genericstorage",
  "apparel",
  "playmat",
  "dice",
  "random",
  "mystery",
  "booster",
  "licensed",
  "lorcana",
] as const;

const prohibitedCatalogCandidateCollapsedSequences = [
  "genericstorage",
  "storagegeneric",
  "deckbox",
  "boxdeck",
  "sealedpack",
  "packsealed",
  "packholder",
  "holderpack",
  "pokemon",
  "magic",
  "yugioh",
  "onepiece",
  "digimon",
  "dragonball",
  "disney",
  "marvel",
  "starwars",
  "fleshandblood",
  "weissschwarz",
  "funko",
  "actualcollectible",
  "actualcard",
  "actualcomic",
  "actualcoin",
  "actualstamp",
] as const;

const collectiblePathTokens = new Set([
  "card",
  "cards",
  "comic",
  "comics",
  "coin",
  "coins",
  "stamp",
  "stamps",
]);

const accompanimentPathTokens = new Set([
  "bundle",
  "bundled",
  "contains",
  "included",
  "includes",
  "inside",
  "loaded",
  "preloaded",
  "supplied",
  "with",
]);

const accompanimentFillerPathTokens = new Set([
  "a",
  "actual",
  "an",
  "bonus",
  "dozen",
  "eight",
  "five",
  "four",
  "free",
  "nine",
  "of",
  "one",
  "real",
  "seven",
  "six",
  "ten",
  "the",
  "three",
  "two",
]);

function isAccompanimentFillerPathToken(token: string) {
  return accompanimentFillerPathTokens.has(token) || /^\d+$/u.test(token);
}

const prohibitedAccompanimentSequences = Array.from(
  collectiblePathTokens,
).flatMap((collectible) =>
  Array.from(accompanimentPathTokens).flatMap((accompaniment) => [
    `${collectible}${accompaniment}`,
    `${accompaniment}${collectible}`,
  ]),
);

const deniedProductPathMatrix = [
  "/cart",
  "/cart/",
  "/cart/add",
  "/en/cart/add",
  "/shop/checkout/payment",
  "/account",
  "/customers/login",
  "/en-us/account/orders",
  "/search",
  "/products/holder/reviews",
  "/fr/products/holder/customer-photos",
  "/recommendations/products",
  "/products/holder/recommendations/more",
  "/api/catalog/products",
  "/admin/products",
  "/cdn/shop/files/product.webp",
  "/cdn-cgi/image/product.webp",
  "/_next/static/chunk.js",
  "/wp-json/wp/v2/products",
  "/graphql",
  "/products//holder",
  "/products/../admin",
  "/products/./holder",
  "/products/%2e%2e/admin",
  "/products/%2fadmin",
  "/products\\holder",
  "/products/%5cholder",
  "/products/%00holder",
  "/cart.js",
  "/checkout.php",
  "/account;foo",
  "/en/cart.json",
  "/products/%2563art",
  "/products/%252563art",
  "/products/%2572ecommendations",
  "/products/holder?variant=1",
  "/products/holder#reviews",
  "/cart-add",
  "/checkout_success",
  "/account~settings",
  "/recommendations-v2",
  "/reviews_v2",
  "/customer-photos-v2",
  "/admin-panel",
  "/cdn-shop/files",
  ...deniedProductPathSegmentTokens.flatMap((token) =>
    deniedRouteChallengeSuffixes.flatMap((suffix) => [
      `/${token}${suffix}`,
      `/en-us/${token.toUpperCase()}${suffix.toUpperCase()}`,
    ]),
  ),
];

function hasUnescapedTerminalAnchor(pattern: string) {
  if (!pattern.endsWith("$")) return false;

  let precedingBackslashes = 0;
  for (let index = pattern.length - 2; pattern[index] === "\\"; index -= 1) {
    precedingBackslashes += 1;
  }

  return precedingBackslashes % 2 === 0;
}

function hasTopLevelAlternation(pattern: string) {
  let escaped = false;
  let groupDepth = 0;
  let insideCharacterClass = false;

  for (const character of pattern) {
    if (escaped) {
      escaped = false;
      continue;
    }

    if (character === "\\") {
      escaped = true;
      continue;
    }

    if (character === "[") {
      insideCharacterClass = true;
      continue;
    }

    if (character === "]") {
      insideCharacterClass = false;
      continue;
    }

    if (insideCharacterClass) continue;
    if (character === "(") groupDepth += 1;
    if (character === ")") groupDepth = Math.max(0, groupDepth - 1);
    if (character === "|" && groupDepth === 0) return true;
  }

  return false;
}

function canonicalUrl(value: string) {
  const url = new URL(value);
  url.hash = "";

  return url.href.replace(/%([0-9a-f]{2})/giu, (_escape, hex: string) => {
    const character = String.fromCharCode(Number.parseInt(hex, 16));

    return /^[a-z0-9\-._~]$/iu.test(character)
      ? character
      : `%${hex.toUpperCase()}`;
  });
}

function isDeniedRouteSegment(segment: string) {
  const normalizedSegment = segment.toLowerCase();

  return deniedProductPathSegmentTokens.some((token) =>
    normalizedSegment.startsWith(token),
  );
}

export function isProhibitedCatalogCandidatePath(path: string) {
  if (
    /^\/products\/(?:magazine-size-(?:resealable-)?comic-bags-100ct|(?:life-)?magazine-size-comic-boards-100ct)$/u.test(
      path.toLowerCase(),
    )
  ) {
    return false;
  }
  const pathTokens = path
    .toLowerCase()
    .split(/[^a-z0-9]+/gu)
    .filter(Boolean);
  const collapsedPath = pathTokens.join("");

  if (
    pathTokens.some((token, index) => {
      const adjacentTokens = `${token}${pathTokens[index + 1] ?? ""}`;

      return prohibitedCatalogCandidateTokenPrefixes.some(
        (prefix) =>
          token.startsWith(prefix) || adjacentTokens.startsWith(prefix),
      );
    }) ||
    prohibitedCatalogCandidateCollapsedSequences.some((sequence) =>
      collapsedPath.includes(sequence),
    ) ||
    prohibitedAccompanimentSequences.some((sequence) =>
      collapsedPath.includes(sequence),
    )
  ) {
    return true;
  }

  return pathTokens.some((token, index) => {
    const nextToken = pathTokens[index + 1];
    if (!nextToken) return false;

    if (
      (collectiblePathTokens.has(token) &&
        accompanimentPathTokens.has(nextToken)) ||
      (accompanimentPathTokens.has(token) &&
        collectiblePathTokens.has(nextToken))
    ) {
      return true;
    }

    if (!accompanimentPathTokens.has(token)) return false;

    for (
      let cursor = index + 1;
      cursor < Math.min(pathTokens.length, index + 5);
      cursor += 1
    ) {
      const candidate = pathTokens[cursor];
      if (collectiblePathTokens.has(candidate)) {
        return pathTokens[cursor + 1] !== "capacity";
      }
      if (!isAccompanimentFillerPathToken(candidate)) return false;
    }

    return false;
  });
}

function patternSourceMentionsDeniedRoute(value: string) {
  if (value.includes("%")) return true;

  const normalizedSource = value.toLowerCase().replace(/\\([/\-_.~;])/gu, "$1");

  return deniedProductPathSegmentTokens.some((token) =>
    normalizedSource.includes(`/${token}`),
  );
}

export function isDeniedProductPath(path: string) {
  if (
    !path.startsWith("/") ||
    path.startsWith("//") ||
    path.includes("?") ||
    path.includes("#") ||
    path.includes(";") ||
    path.includes("%") ||
    /[\\\u0000-\u001f\u007f]/u.test(path)
  ) {
    return true;
  }

  if (/\s/u.test(path)) return true;

  if (isProhibitedCatalogCandidatePath(path)) return true;

  const segments = path.split("/").slice(1);
  if (segments.at(-1) === "") segments.pop();

  if (
    segments.length === 0 ||
    segments.some((segment) => {
      return (
        segment === "" ||
        segment === "." ||
        segment === ".." ||
        isDeniedRouteSegment(segment)
      );
    })
  ) {
    return true;
  }

  return false;
}

const productPathPatternSchema = z
  .string()
  .trim()
  .min(2)
  .superRefine((value, context) => {
    if (
      !value.startsWith("^/") ||
      !hasUnescapedTerminalAnchor(value) ||
      hasTopLevelAlternation(value) ||
      patternSourceMentionsDeniedRoute(value)
    ) {
      context.addIssue({
        code: "custom",
        message: "Product path patterns must be fully anchored with ^ and $",
      });
      return;
    }

    let pattern: RegExp;
    try {
      pattern = new RegExp(value);
    } catch {
      context.addIssue({
        code: "custom",
        message: "Product path pattern must be a valid regular expression",
      });
      return;
    }

    // Runtime discovery must call isDeniedProductPath before source patterns.
    // These probes are defense in depth against an unsafe registry edit.
    if (deniedProductPathMatrix.some((path) => pattern.test(path))) {
      context.addIssue({
        code: "custom",
        message: "Product path pattern includes a prohibited route",
      });
    }
  });

const mediaRightsSchema = z.discriminatedUnion("status", [
  z.object({ status: z.literal("pending") }).strict(),
  z
    .object({
      status: z.literal("approved"),
      evidence: knownValueSchema.min(8),
    })
    .strict(),
  z
    .object({
      status: z.literal("denied"),
      evidence: knownValueSchema.min(8).optional(),
    })
    .strict(),
]);

export const sourceRegistryEntrySchema = z
  .object({
    id: sourceIdSchema,
    origin: httpsOriginSchema,
    kind: z.enum(["manufacturer", "brand", "authorized-distributor"]),
    trustTier: z.enum(["primary", "secondary"]),
    robotsUrl: httpsUrlSchema,
    sitemapUrls: z.array(httpsUrlSchema).min(1),
    productPathPatterns: z.array(productPathPatternSchema).min(1),
    crawlDelayMs: z.number().int().min(2_000),
    mediaRights: mediaRightsSchema,
    enabled: z.boolean(),
  })
  .strict()
  .superRefine((source, context) => {
    const crawlUrls = [source.robotsUrl, ...source.sitemapUrls];
    const canonicalSitemapUrls = new Set<string>();

    crawlUrls.forEach((crawlUrl, index) => {
      if (new URL(crawlUrl).origin !== source.origin) {
        context.addIssue({
          code: "custom",
          path: index === 0 ? ["robotsUrl"] : ["sitemapUrls", index - 1],
          message: "Crawl metadata must share the configured origin",
        });
      }
    });

    source.sitemapUrls.forEach((sitemapUrl, index) => {
      const canonicalSitemapUrl = canonicalUrl(sitemapUrl);

      if (canonicalSitemapUrls.has(canonicalSitemapUrl)) {
        context.addIssue({
          code: "custom",
          path: ["sitemapUrls", index],
          message: `Duplicate sitemap URL: ${canonicalSitemapUrl}`,
        });
      }
      canonicalSitemapUrls.add(canonicalSitemapUrl);
    });
  });

export const sourceRegistrySchema = z
  .array(sourceRegistryEntrySchema)
  .min(1)
  .superRefine((sources, context) => {
    const sourceIds = new Set<string>();
    const origins = new Set<string>();

    sources.forEach((source, index) => {
      if (sourceIds.has(source.id)) {
        context.addIssue({
          code: "custom",
          path: [index, "id"],
          message: `Duplicate source id: ${source.id}`,
        });
      }
      sourceIds.add(source.id);

      if (origins.has(source.origin)) {
        context.addIssue({
          code: "custom",
          path: [index, "origin"],
          message: `Duplicate source origin: ${source.origin}`,
        });
      }
      origins.add(source.origin);
    });
  });

const priceSchema = z.object({
  amount: z.number().int().nonnegative(),
  currency: z.literal("USD"),
});

const knownRecordSchema = z
  .record(knownValueSchema, knownValueSchema)
  .refine((record) => Object.keys(record).length > 0, {
    message: "At least one verified value is required",
  });

const remoteMediaSchema = z
  .object({
    url: httpsUrlSchema,
    width: z.number().int().positive().nullable(),
    height: z.number().int().positive().nullable(),
  })
  .superRefine((media, context) => {
    if ((media.width === null) !== (media.height === null)) {
      context.addIssue({
        code: "custom",
        path: media.width === null ? ["width"] : ["height"],
        message: "Remote media dimensions must be both known or both null",
      });
    }
  });

export const rawDiscoveredProductSchema = z
  .object({
    sourceId: sourceIdSchema,
    sourceUrl: httpsUrlSchema,
    brand: knownValueSchema,
    title: knownValueSchema,
    sku: knownValueSchema,
    price: priceSchema.nullable(),
    availability: z.enum(["in-stock", "low-stock", "out-of-stock", "unknown"]),
    description: z.string().trim(),
    specs: knownRecordSchema,
    variants: z.array(
      z.object({
        sku: knownValueSchema,
        title: knownValueSchema,
        options: knownRecordSchema,
      }),
    ),
    remoteMedia: z.array(remoteMediaSchema),
    fetchedAt: z.iso.datetime(),
  })
  .strict();

export const researchProductSchema = rawDiscoveredProductSchema.extend({
  category: categorySchema,
  materials: z.array(knownValueSchema).min(1),
  dimensionsText: knownValueSchema,
  capacity: knownValueSchema,
  compatibility: z.array(knownValueSchema).min(1),
  publishable: z.boolean(),
  rejectionReasons: z.array(knownValueSchema),
});

export type SourceRegistryEntry = z.infer<typeof sourceRegistryEntrySchema>;
export type ResearchProduct = z.infer<typeof researchProductSchema>;
