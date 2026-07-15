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
      message: "Origin must not contain a path, query, fragment, or trailing slash",
    });
  }
});

const forbiddenProductPaths = [
  "/cart/",
  "/checkout/",
  "/account/",
  "/search/",
  "/reviews/",
  "/customer-photos/",
];

const productPathPatternSchema = z
  .string()
  .trim()
  .min(2)
  .superRefine((value, context) => {
    if (!value.startsWith("^/")) {
      context.addIssue({
        code: "custom",
        message: "Product path patterns must be anchored to the path root",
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

    if (forbiddenProductPaths.some((path) => pattern.test(path))) {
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

    crawlUrls.forEach((crawlUrl, index) => {
      if (new URL(crawlUrl).origin !== source.origin) {
        context.addIssue({
          code: "custom",
          path: index === 0 ? ["robotsUrl"] : ["sitemapUrls", index - 1],
          message: "Crawl metadata must share the configured origin",
        });
      }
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
    availability: z.enum([
      "in-stock",
      "low-stock",
      "out-of-stock",
      "unknown",
    ]),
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
