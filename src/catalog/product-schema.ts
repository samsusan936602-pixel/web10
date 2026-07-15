import { z } from "zod";

export const categorySchema = z.enum([
  "card-protection",
  "graded-storage",
  "binder-systems",
  "comic-protection",
  "coin-stamp-storage",
]);

const moneySchema = z.object({
  amount: z.number().int().min(999).max(9999),
  currency: z.literal("USD"),
});

const unavailableValues = new Set([
  "unknown",
  "n/a",
  "not available",
  "tbd",
  "to be determined",
  "unspecified",
  "pending",
]);

function knownValueString(minimumLength = 1) {
  return z
    .string()
    .trim()
    .min(minimumLength)
    .refine((value) => !unavailableValues.has(value.toLowerCase()), {
      message: "A verified value is required",
    });
}

export const knownValueStringSchema = knownValueString();

const variantFields = {
  id: z.string().min(3),
  sku: z.string().min(2).regex(/^\S+$/),
  title: z.string().min(1),
  options: z.record(knownValueStringSchema, knownValueStringSchema),
  price: moneySchema,
  compareAtPrice: moneySchema.nullable(),
};

export const variantSchema = z.discriminatedUnion("inventoryStatus", [
  z.object({
    ...variantFields,
    inventoryStatus: z.literal("in-stock"),
    availableQuantity: z.number().int().positive(),
  }),
  z.object({
    ...variantFields,
    inventoryStatus: z.literal("low-stock"),
    availableQuantity: z.number().int().positive(),
  }),
  z.object({
    ...variantFields,
    inventoryStatus: z.literal("out-of-stock"),
    availableQuantity: z.literal(0),
  }),
]);

const safeImageFilename =
  "[a-z0-9]+(?:[._-][a-z0-9]+)*\\.(?:avif|jpe?g|png|webp)";

const mediaFields = {
  width: z.number().int().min(1600),
  height: z.number().int().min(1600),
  alt: knownValueString(12),
};

const generatedMediaSchema = z.object({
  src: z.string().regex(new RegExp(`^/images/products/${safeImageFilename}$`)),
  ...mediaFields,
});

const importedMediaSchema = z.object({
  src: z
    .string()
    .regex(new RegExp(`^/media/products/imported/${safeImageFilename}$`)),
  ...mediaFields,
});

const internalSourceUrlSchema = z.string().regex(
  /^internal:\/\/[a-z0-9]+(?:[.-][a-z0-9]+)*(?:\/[a-z0-9]+(?:[._-][a-z0-9]+)*)*$/,
  "Generated concepts require a canonical internal source record",
);

const httpsSourceUrlSchema = z
  .url()
  .refine((value) => value.startsWith("https://"), {
    message: "Imported products require an HTTPS source URL",
  });

const generatedSourceMetadataSchema = z.object({
  source: knownValueString(2),
  sourceProductId: knownValueString().optional(),
  sourceUrl: internalSourceUrlSchema,
  authorizationEvidence: knownValueString(8).optional(),
});

const importedSourceMetadataSchema = z.object({
  source: knownValueString(2),
  sourceProductId: knownValueString(),
  sourceUrl: httpsSourceUrlSchema,
  authorizationEvidence: knownValueString(8),
});

const productFields = {
  id: z.string().min(3),
  handle: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().min(3),
  description: z.string().min(30),
  category: categorySchema,
  tags: z.array(z.string()).min(1),
  featured: z.boolean(),
  options: z.array(
    z.object({
      name: knownValueStringSchema,
      values: z.array(knownValueStringSchema).min(1),
    }),
  ),
  variants: z.array(variantSchema).min(1),
  materials: z.array(knownValueStringSchema).min(1),
  dimensions: z.object({
    widthMm: z.number().positive(),
    heightMm: z.number().positive(),
    depthMm: z.number().positive(),
  }),
  capacity: knownValueStringSchema,
  compatibility: z.array(knownValueStringSchema).min(1),
  protectionFeatures: z.array(knownValueStringSchema).min(1),
  careInstructions: z.array(knownValueStringSchema).min(1),
  warnings: z.array(z.string()),
};

const lastVerifiedAtSchema = z.iso.date().refine(
  (value) => value <= new Date().toISOString().slice(0, 10),
  "Verification date cannot be in the future",
);

export const productSchema = z.discriminatedUnion("rightsStatus", [
  z.object({
    ...productFields,
    media: z.array(generatedMediaSchema).min(1),
    sourceMetadata: generatedSourceMetadataSchema,
    rightsStatus: z.literal("owned-generated"),
    lastVerifiedAt: lastVerifiedAtSchema,
  }),
  z.object({
    ...productFields,
    media: z.array(importedMediaSchema).min(1),
    sourceMetadata: importedSourceMetadataSchema,
    rightsStatus: z.literal("owned-import"),
    lastVerifiedAt: lastVerifiedAtSchema,
  }),
  z.object({
    ...productFields,
    media: z.array(importedMediaSchema).min(1),
    sourceMetadata: importedSourceMetadataSchema,
    rightsStatus: z.literal("licensed-import"),
    lastVerifiedAt: lastVerifiedAtSchema,
  }),
]);

export const catalogSchema = z
  .array(productSchema)
  .min(10)
  .superRefine((products, context) => {
    const productIds = new Set<string>();
    const handles = new Set<string>();
    const variantIds = new Set<string>();
    const skus = new Set<string>();

    products.forEach((product, productIndex) => {
      if (productIds.has(product.id)) {
        context.addIssue({
          code: "custom",
          path: [productIndex, "id"],
          message: `Duplicate product id: ${product.id}`,
        });
      }
      productIds.add(product.id);

      if (handles.has(product.handle)) {
        context.addIssue({
          code: "custom",
          path: [productIndex, "handle"],
          message: `Duplicate product handle: ${product.handle}`,
        });
      }
      handles.add(product.handle);

      product.variants.forEach((variant, variantIndex) => {
        if (variantIds.has(variant.id)) {
          context.addIssue({
            code: "custom",
            path: [productIndex, "variants", variantIndex, "id"],
            message: `Duplicate variant id: ${variant.id}`,
          });
        }
        variantIds.add(variant.id);

        if (skus.has(variant.sku)) {
          context.addIssue({
            code: "custom",
            path: [productIndex, "variants", variantIndex, "sku"],
            message: `Duplicate variant SKU: ${variant.sku}`,
          });
        }
        skus.add(variant.sku);
      });
    });
  });

export type ProductCategory = z.infer<typeof categorySchema>;
export type ProductVariant = z.infer<typeof variantSchema>;
export type Product = z.infer<typeof productSchema>;
