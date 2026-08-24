import type { Metadata } from "next";
import type { Product } from "@/src/catalog/product-schema";
import { siteConfig } from "@/src/config/site-config";

export function productMetadata(product: Product): Metadata {
  const canonical = `${siteConfig.siteUrl}/products/${product.handle}/`;
  return {
    title: `${product.title} | VAULTED`,
    description: product.description,
    alternates: { canonical },
    openGraph: {
      type: "website",
      title: product.title,
      description: product.description,
      url: canonical,
      images: product.media.map((media) => ({
        url: `${siteConfig.siteUrl}${media.src}`,
        width: media.width,
        height: media.height,
        alt: media.alt,
      })),
    },
  };
}
