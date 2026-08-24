"use client";

import { useSearchParams } from "next/navigation";
import { searchPublishedCatalog } from "@/src/catalog/local-catalog-repository";
import { catalog } from "@/src/data/catalog";
import { SearchResults } from "./search-results";

export function SearchClient() {
  const searchParams = useSearchParams();
  const query = searchParams.get("q")?.trim() ?? "";
  const products = searchPublishedCatalog(catalog, query);

  return (
    <SearchResults query={query} products={products} total={products.length} />
  );
}
