import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { storefrontCategories } from "@/src/catalog/storefront";
import { ProductCard } from "@/src/components/catalog/product-card";
import { ArchiveHero } from "@/src/components/home/archive-hero";
import { CategoryEntrances } from "@/src/components/home/category-entrances";
import { MaterialStory } from "@/src/components/home/material-story";
import { ProtectionProcess } from "@/src/components/home/protection-process";
import { TrustServices } from "@/src/components/home/trust-services";
import { Container } from "@/src/components/ui/container";
import { catalog } from "@/src/data/catalog";

const licensedCatalog = catalog.filter(
  (product) => product.rightsStatus === "licensed-import",
);

function productForCategory(category: (typeof licensedCatalog)[number]["category"]) {
  return (
    licensedCatalog.find(
      (product) =>
        product.category === category &&
        product.variants[0].inventoryStatus === "in-stock",
    ) ?? licensedCatalog.find((product) => product.category === category)
  );
}

const heroProducts = [
  productForCategory("binder-systems"),
  productForCategory("graded-storage"),
  productForCategory("comic-protection"),
].filter((product): product is (typeof licensedCatalog)[number] => Boolean(product));

const featuredProducts = storefrontCategories
  .map((category) => productForCategory(category.id))
  .filter((product): product is (typeof licensedCatalog)[number] => Boolean(product));

export default function HomePage() {
  return (
    <main className="overflow-hidden">
      <ArchiveHero products={heroProducts} />
      <CategoryEntrances />

      <section aria-labelledby="featured-title" className="bg-[var(--paper-white)] py-16 md:py-24">
        <Container>
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <div>
              <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">
                The protection edit
              </p>
              <h2 id="featured-title" className="mt-3 text-5xl tracking-[-0.04em] md:text-7xl">
                Curated for serious collections
              </h2>
            </div>
            <Link href="/collections/all/" className="inline-flex items-center gap-2 text-sm font-bold">
              Browse all {licensedCatalog.length} products <ArrowRight aria-hidden="true" size={17} />
            </Link>
          </div>
          <div className="mt-10 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </Container>
      </section>

      <MaterialStory product={featuredProducts[2]} />
      <ProtectionProcess />
      <TrustServices />
    </main>
  );
}
