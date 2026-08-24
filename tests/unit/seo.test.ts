import { describe, expect, it } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { productMetadata } from "@/src/seo/metadata";
import { catalog } from "@/src/data/catalog";

describe("SEO boundaries", () => {
  it("allows crawlers to index the public storefront", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: "https://geranoveltis.com/sitemap.xml",
    });
  });

  it("uses unique product metadata", () => {
    const metadata = productMetadata(catalog[0]);
    expect(metadata.title).toContain(catalog[0].title);
    expect(metadata.alternates?.canonical).toContain(
      `/products/${catalog[0].handle}/`,
    );
  });

  it("includes public help and policy routes but excludes private demo routes", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls.some((url) => url.endsWith("/policies/returns/"))).toBe(true);
    expect(urls.some((url) => url.endsWith("/protection-guide/"))).toBe(true);
    expect(urls.some((url) => url.endsWith("/login/"))).toBe(false);
    expect(urls.some((url) => url.endsWith("/cart/"))).toBe(false);
  });
});
