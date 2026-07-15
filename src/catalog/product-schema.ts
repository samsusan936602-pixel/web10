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

const mediaSchema = z.object({
  src: z.string().regex(/^\/(?:images\/products|media\/products\/imported)\//),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  alt: z.string().min(12),
});

export const variantSchema = z.object({
  id: z.string().min(3),
  sku: z.string().min(2).regex(/^\S+$/),
  title: z.string().min(1),
  options: z.record(z.string(), z.string()),
  price: moneySchema,
  compareAtPrice: moneySchema.nullable(),
  inventoryStatus: z.enum(["in-stock", "low-stock", "out-of-stock"]),
  availableQuantity: z.number().int().nonnegative(),
});

export const productSchema = z
  .object({
    id: z.string().min(3),
    handle: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
    title: z.string().min(3),
    description: z.string().min(30),
    category: categorySchema,
    tags: z.array(z.string()).min(1),
    featured: z.boolean(),
    options: z.array(
      z.object({ name: z.string(), values: z.array(z.string()).min(1) }),
    ),
    variants: z.array(variantSchema).min(1),
    materials: z.array(z.string()).min(1),
    dimensions: z.object({
      widthMm: z.number().positive(),
      heightMm: z.number().positive(),
      depthMm: z.number().positive(),
    }),
    capacity: z.string().min(1),
    compatibility: z.array(z.string()).min(1),
    protectionFeatures: z.array(z.string()).min(1),
    careInstructions: z.array(z.string()).min(1),
    warnings: z.array(z.string()),
    media: z.array(mediaSchema).min(1),
    sourceMetadata: z.object({
      source: z.string().min(2),
      sourceProductId: z.string().min(1).optional(),
      sourceUrl: z.union([z.url(), z.string().startsWith("internal://")]),
      authorizationEvidence: z.string().min(8).optional(),
    }),
    rightsStatus: z.enum([
      "owned-generated",
      "owned-import",
      "licensed-import",
    ]),
    lastVerifiedAt: z.iso.date(),
  })
  .superRefine((product, context) => {
    const imported =
      product.rightsStatus === "owned-import" ||
      product.rightsStatus === "licensed-import";

    if (
      imported &&
      (!product.sourceMetadata.sourceProductId ||
        !product.sourceMetadata.authorizationEvidence ||
        !product.sourceMetadata.sourceUrl.startsWith("https://"))
    ) {
      context.addIssue({
        code: "custom",
        path: ["sourceMetadata"],
        message:
          "Imported products require an HTTPS source, source product ID, and authorization evidence",
      });
    }

    if (
      imported &&
      product.media.some(
        (item) => !item.src.startsWith("/media/products/imported/"),
      )
    ) {
      context.addIssue({
        code: "custom",
        path: ["media"],
        message: "Imported products require reviewed local imported media",
      });
    }

    if (
      !imported &&
      !product.sourceMetadata.sourceUrl.startsWith("internal://")
    ) {
      context.addIssue({
        code: "custom",
        path: ["sourceMetadata", "sourceUrl"],
        message: "Generated concepts require an internal source record",
      });
    }
  });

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
