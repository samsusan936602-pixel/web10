import type { Product } from "@/src/catalog/product-schema";
import type { CatalogRepository, CatalogResult } from "@/src/domain/contracts";

function searchableText(product: Product) {
  return [
    product.title,
    product.description,
    product.category,
    product.sourceMetadata.source,
    product.capacity,
    ...product.tags,
    ...product.materials,
    ...product.compatibility,
    ...product.protectionFeatures,
  ]
    .join(" ")
    .toLocaleLowerCase("en-US");
}

export function searchPublishedCatalog(
  sourceProducts: readonly Product[],
  search: string | undefined = "",
  category?: string,
) {
  const normalizedSearch = search.trim().toLocaleLowerCase("en-US");
  return sourceProducts
    .filter((product) => product.rightsStatus === "licensed-import")
    .filter((product) => {
      const categoryMatches = !category || product.category === category;
      const searchMatches =
        normalizedSearch.length === 0 ||
        searchableText(product).includes(normalizedSearch);
      return categoryMatches && searchMatches;
    });
}

export function createLocalCatalogRepository(
  sourceProducts: readonly Product[],
): CatalogRepository<Product> {
  const published = sourceProducts.filter(
    (product) => product.rightsStatus === "licensed-import",
  );

  return {
    async list(query): Promise<CatalogResult<Product>> {
      const products = searchPublishedCatalog(
        published,
        query.search,
        query.category,
      );

      return { products, total: products.length };
    },
    async getByHandle(handle) {
      return published.find((product) => product.handle === handle) ?? null;
    },
    async getFeatured(limit) {
      return published
        .filter((product) => product.featured)
        .concat(published.filter((product) => !product.featured))
        .slice(0, limit);
    },
  };
}
