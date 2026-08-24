import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { storefrontCategories } from "@/src/catalog/storefront";
import { ProductCard } from "@/src/components/catalog/product-card";
import { Container } from "@/src/components/ui/container";
import { catalog } from "@/src/data/catalog";

export const metadata: Metadata = {
  title: "All protection",
  description: "Browse the complete VAULTED catalog of licensed collection-protection supplies.",
};

const licensedCatalog = catalog.filter(
  (product) => product.rightsStatus === "licensed-import",
);

export default function CatalogPage() {
  return (
    <main className="bg-[var(--paper-white)]">
      <section className="border-b border-[var(--archive-line)] bg-[var(--archive-clay)] py-16 md:py-24">
        <Container>
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-bold">
            <ArrowLeft aria-hidden="true" size={17} /> Back home
          </Link>
          <h1 className="mt-12 text-[clamp(4rem,9vw,8.5rem)] leading-[0.86] tracking-[-0.055em]">
            All protection
          </h1>
          <div className="mt-10 flex flex-col justify-between gap-5 border-t border-[var(--ink)]/20 pt-6 md:flex-row md:items-end">
            <p className="max-w-xl text-lg leading-8 text-[var(--graphite)]">
              {licensedCatalog.length} real protection and storage products across{" "}
              {storefrontCategories.length} collection types. No collectibles, random packs or
              chance products.
            </p>
            <p className="text-sm font-bold tracking-[0.12em] uppercase">
              {licensedCatalog.length} products · {storefrontCategories.length} categories
            </p>
          </div>
        </Container>
      </section>

      {storefrontCategories.map((category, index) => {
        const products = licensedCatalog.filter((product) => product.category === category.id);
        return (
          <section
            key={category.id}
            id={category.id}
            aria-labelledby={`${category.id}-title`}
            className={index % 2 === 0 ? "bg-white py-20 md:py-28" : "bg-[var(--warm-white)] py-20 md:py-28"}
          >
            <Container>
              <div className="grid gap-8 border-b border-[var(--archive-line)] pb-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
                <div>
                  <p className="text-sm font-bold tracking-[0.14em] text-[var(--graphite)] uppercase">
                    0{index + 1} / {products.length} {products.length === 1 ? "product" : "products"}
                  </p>
                  <h2 id={`${category.id}-title`} className="mt-3 text-5xl tracking-[-0.035em] md:text-7xl">
                    {category.name}
                  </h2>
                </div>
                <p className="max-w-lg text-base leading-7 text-[var(--graphite)] lg:justify-self-end">
                  {category.description}
                </p>
              </div>
              <div className="mt-12 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </Container>
          </section>
        );
      })}
    </main>
  );
}
