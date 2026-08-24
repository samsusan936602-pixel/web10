import Link from "next/link";
import type { Product } from "@/src/catalog/product-schema";
import { storefrontCategories } from "@/src/catalog/storefront";
import { ProductCard } from "@/src/components/catalog/product-card";
import { Container } from "@/src/components/ui/container";

export function SearchResults({
  query,
  products,
  total,
}: {
  query: string;
  products: readonly Product[];
  total: number;
}) {
  return (
    <main className="bg-[var(--paper-white)] py-14 md:py-20">
      <Container>
        <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">
          Real catalog search
        </p>
        <h1 className="mt-4 text-6xl tracking-[-0.045em] md:text-8xl">
          Search protection gear
        </h1>
        <form
          role="search"
          aria-label="Catalog search"
          action="/search/"
          className="mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row"
        >
          <label className="sr-only" htmlFor="catalog-search">
            Search the catalog
          </label>
          <input
            id="catalog-search"
            name="q"
            type="search"
            defaultValue={query}
            placeholder="Search by product, material, fit or brand"
            className="min-h-12 flex-1 rounded-full border border-[var(--archive-line)] bg-white px-5"
          />
          <button className="min-h-12 rounded-full bg-[var(--ultraviolet)] px-7 font-bold text-white">
            Search
          </button>
        </form>

        {total > 0 ? (
          <>
            <div className="mt-12 flex items-end justify-between border-b border-[var(--archive-line)] pb-5">
              <p className="font-bold">
                {total} {total === 1 ? "result" : "results"}
              </p>
              <Link href="/search/" className="text-sm font-bold underline underline-offset-4">
                Clear search
              </Link>
            </div>
            <div className="mt-8 grid gap-x-5 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        ) : (
          <section className="mt-12 border-y border-[var(--archive-line)] py-12">
            <h2 className="text-4xl">No protection gear matched “{query}”</h2>
            <p className="mt-4 max-w-xl leading-7 text-[var(--graphite)]">
              Check the spelling, try a material or format, or continue through
              one of the five approved protection categories.
            </p>
            <Link
              href="/collections/all/"
              className="mt-6 inline-flex min-h-11 items-center rounded-full bg-[var(--ultraviolet)] px-5 font-bold text-white"
            >
              Browse all products
            </Link>
            <nav aria-label="Search recovery categories" className="mt-8 flex flex-wrap gap-3">
              {storefrontCategories.map((category) => (
                <Link
                  key={category.id}
                  href={`/collections/all/#${category.id}`}
                  className="rounded-full border border-[var(--archive-line)] px-4 py-2 text-sm font-bold"
                >
                  {category.name}
                </Link>
              ))}
            </nav>
          </section>
        )}
      </Container>
    </main>
  );
}
