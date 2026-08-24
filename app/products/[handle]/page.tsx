import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Info, TriangleAlert } from "lucide-react";
import { notFound } from "next/navigation";
import { categoryName } from "@/src/catalog/storefront";
import { AddToCartButton } from "@/src/components/cart/add-to-cart-button";
import { ProductCard } from "@/src/components/catalog/product-card";
import { Container } from "@/src/components/ui/container";
import { Price } from "@/src/components/ui/price";
import { catalog } from "@/src/data/catalog";
import { productMetadata } from "@/src/seo/metadata";

interface ProductPageProps {
  params: Promise<{ handle: string }>;
}

export function generateStaticParams() {
  return catalog
    .filter((product) => product.rightsStatus === "licensed-import")
    .map((product) => ({ handle: product.handle }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { handle } = await params;
  const product = catalog.find((entry) => entry.handle === handle);

  if (!product) return {};

  return productMetadata(product);
}

function inventoryLabel(status: string, quantity: number) {
  if (status === "in-stock") return `In stock · ${quantity} available`;
  if (status === "low-stock") return `Low stock · ${quantity} available`;
  return "Currently unavailable";
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { handle } = await params;
  const product = catalog.find(
    (entry) => entry.handle === handle && entry.rightsStatus === "licensed-import",
  );

  if (!product) notFound();

  const variant = product.variants[0];
  const media = product.media[0];
  const related = catalog
    .filter(
      (entry) =>
        entry.id !== product.id &&
        entry.category === product.category &&
        entry.rightsStatus === "licensed-import",
    )
    .slice(0, 3);
  const relatedProducts = related.length > 0 ? related : catalog.filter((entry) => entry.id !== product.id).slice(0, 3);

  return (
    <main className="bg-[var(--paper-white)]">
      <Container className="py-8 md:py-10">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-[var(--graphite)]">
          <Link href="/collections/all/" className="inline-flex items-center gap-2 font-semibold hover:text-[var(--ink)]">
            <ArrowLeft aria-hidden="true" size={16} /> Back to catalog
          </Link>
          <span aria-hidden="true">/</span>
          <span>{categoryName(product.category)}</span>
        </nav>
      </Container>

      <Container className="grid gap-12 pb-20 md:pb-28 lg:grid-cols-[1.05fr_0.95fr] lg:items-start lg:gap-20">
        <div className="overflow-hidden rounded-[24px] bg-[var(--warm-white)] ring-1 ring-[var(--archive-line)]">
          <Image
            src={media.src}
            alt={media.alt}
            width={media.width}
            height={media.height}
            priority
            sizes="(max-width: 1023px) 100vw, 52vw"
            className="h-auto w-full"
          />
        </div>

        <div className="lg:sticky lg:top-8">
          <p className="text-sm font-bold tracking-[0.14em] text-[var(--graphite)] uppercase">
            {product.sourceMetadata.source} · {categoryName(product.category)}
          </p>
          <h1 className="mt-4 text-[clamp(3rem,6vw,5.8rem)] leading-[0.94] tracking-[-0.045em] text-[var(--ink)]">
            {product.title}
          </h1>
          <p className="mt-7 text-3xl font-semibold">
            <Price amount={variant.price.amount} currency={variant.price.currency} />
          </p>
          <p
            className={
              "mt-5 inline-flex items-center gap-2 text-sm font-bold " +
              (variant.inventoryStatus === "out-of-stock" ? "text-[var(--warning)]" : "text-[var(--success)]")
            }
          >
            <CheckCircle2 aria-hidden="true" size={18} />
            {inventoryLabel(variant.inventoryStatus, variant.availableQuantity)}
          </p>
          <AddToCartButton
            variantId={variant.id}
            disabled={variant.inventoryStatus === "out-of-stock"}
          />

          <section aria-labelledby="description-title" className="mt-10 border-t border-[var(--archive-line)] pt-8">
            <h2 id="description-title" className="text-3xl tracking-[-0.02em]">
              Description
            </h2>
            <p className="mt-4 text-base leading-8 text-[var(--graphite)]">{product.description}</p>
          </section>

          <div className="mt-9 rounded-[18px] bg-[var(--archive-sage)] p-6">
            <p className="flex items-start gap-3 text-sm leading-6 text-[var(--ink)]">
              <Info aria-hidden="true" className="mt-0.5 shrink-0" size={18} />
              Specifications and compatibility are reproduced from the published product record.
              Measure your protected item before ordering.
            </p>
          </div>
        </div>
      </Container>

      <section
        aria-label="Product specifications"
        className="border-y border-[var(--archive-line)] bg-[var(--warm-white)] py-20 md:py-28"
      >
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.72fr_1.28fr]">
            <div>
              <p className="text-sm font-bold tracking-[0.14em] text-[var(--graphite)] uppercase">Product record</p>
              <h2 className="mt-3 text-5xl tracking-[-0.03em] md:text-7xl">The details that matter.</h2>
            </div>
            <dl className="grid border-t border-[var(--archive-line)] sm:grid-cols-2">
              <div className="border-b border-[var(--archive-line)] py-7 sm:border-r sm:pr-8">
                <dt className="text-sm font-bold text-[var(--graphite)]">Materials</dt>
                <dd className="mt-3 text-lg leading-7">{product.materials.join(", ")}</dd>
              </div>
              <div className="border-b border-[var(--archive-line)] py-7 sm:pl-8">
                <dt className="text-sm font-bold text-[var(--graphite)]">Dimensions</dt>
                <dd className="mt-3 text-lg leading-7">
                  {product.dimensions.widthMm} × {product.dimensions.heightMm} × {product.dimensions.depthMm} mm
                </dd>
              </div>
              <div className="border-b border-[var(--archive-line)] py-7 sm:border-r sm:pr-8">
                <dt className="text-sm font-bold text-[var(--graphite)]">Capacity</dt>
                <dd className="mt-3 text-lg leading-7">{product.capacity}</dd>
              </div>
              <div className="border-b border-[var(--archive-line)] py-7 sm:pl-8">
                <dt className="text-sm font-bold text-[var(--graphite)]">Compatibility</dt>
                <dd className="mt-3 text-lg leading-7">{product.compatibility.join(", ")}</dd>
              </div>
              <div className="border-b border-[var(--archive-line)] py-7 sm:col-span-2">
                <dt className="text-sm font-bold text-[var(--graphite)]">Protection features</dt>
                <dd className="mt-3 text-lg leading-8">{product.protectionFeatures.join(" · ")}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-16 grid gap-6 md:grid-cols-2">
            <article className="rounded-[18px] border border-[var(--archive-line)] bg-white p-7 md:p-9">
              <h2 className="flex items-center gap-3 text-2xl font-semibold">
                <TriangleAlert aria-hidden="true" size={23} /> Usage notes
              </h2>
              <ul className="mt-5 grid gap-3 text-[var(--graphite)]">
                {product.warnings.map((warning) => (
                  <li key={warning}>{warning}</li>
                ))}
              </ul>
            </article>
            <article className="rounded-[18px] border border-[var(--archive-line)] bg-white p-7 md:p-9">
              <h2 className="text-2xl font-semibold">Care instructions</h2>
              <ul className="mt-5 grid gap-3 text-[var(--graphite)]">
                {product.careInstructions.map((instruction) => (
                  <li key={instruction}>{instruction}</li>
                ))}
              </ul>
            </article>
          </div>
        </Container>
      </section>

      <section aria-label="Related protection" className="bg-white py-20 md:py-28">
        <Container>
          <div className="flex flex-col justify-between gap-5 md:flex-row md:items-end">
            <h2 className="text-5xl tracking-[-0.03em] md:text-7xl">Related protection</h2>
            <Link href="/collections/all/" className="inline-flex items-center gap-2 font-bold">
              Return to the full catalog <ArrowRight aria-hidden="true" size={18} />
            </Link>
          </div>
          <div className="mt-12 grid gap-x-7 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {relatedProducts.map((entry) => (
              <ProductCard key={entry.id} product={entry} />
            ))}
          </div>
        </Container>
      </section>
    </main>
  );
}
