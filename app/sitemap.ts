import type { MetadataRoute } from "next";
import { siteConfig } from "@/src/config/site-config";
import { catalog } from "@/src/data/catalog";
import { policySlugs } from "@/src/legal/policies";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicRoutes = [
    "",
    "collections/all/",
    "search/",
    "protection-guide/",
    "faq/",
    "contact/",
    "track-order/",
    "policies/",
    "privacy-choices/",
    ...policySlugs.map((slug) => `policies/${slug}/`),
    ...catalog
      .filter((product) => product.rightsStatus === "licensed-import")
      .map((product) => `products/${product.handle}/`),
  ];

  return publicRoutes.map((route) => ({
    url: `${siteConfig.siteUrl}/${route}`,
    lastModified: new Date(siteConfig.policyEffectiveDate),
  }));
}
