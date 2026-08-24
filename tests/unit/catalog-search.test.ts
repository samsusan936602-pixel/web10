import { describe, expect, it } from "vitest";
import { createLocalCatalogRepository } from "@/src/catalog/local-catalog-repository";
import { catalog } from "@/src/data/catalog";

describe("local catalog search", () => {
  const repository = createLocalCatalogRepository(catalog);

  it("searches published product facts case-insensitively", async () => {
    const result = await repository.list({ search: "COMIC" });

    expect(result.total).toBeGreaterThan(0);
    expect(
      result.products.every(
        (product) =>
          product.rightsStatus === "licensed-import" &&
          [
            product.title,
            product.description,
            product.category,
            product.sourceMetadata.source,
            ...product.materials,
            ...product.compatibility,
            ...product.tags,
          ]
            .join(" ")
            .toLowerCase()
            .includes("comic"),
      ),
    ).toBe(true);
  });

  it("returns all 117 licensed products for an empty query", async () => {
    const result = await repository.list({ search: "   " });

    expect(result.total).toBe(117);
    expect(
      result.products.every(
        (product) => product.rightsStatus === "licensed-import",
      ),
    ).toBe(true);
  });

  it("returns an empty result for an unmatched query", async () => {
    const result = await repository.list({ search: "not-a-vaulted-product" });

    expect(result).toEqual({ products: [], total: 0 });
  });
});
