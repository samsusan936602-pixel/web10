import Image from "next/image";
import Link from "next/link";
import type { Product } from "@/src/catalog/product-schema";
import { categoryName } from "@/src/catalog/storefront";
import { Price } from "@/src/components/ui/price";

export function ProductCard({ product }: { product: Product }) {
  const variant = product.variants[0];
  const media = product.media[0];

  return (
    <article className="group min-w-0">
      <Link
        href={`/products/${product.handle}/`}
        aria-label={`View ${product.title}`}
        className="block rounded-[18px] focus-visible:outline-offset-4"
      >
        <div className="relative aspect-square overflow-hidden rounded-[18px] bg-white shadow-[0_22px_70px_rgba(31,38,51,0.08)] ring-1 ring-[var(--archive-line)] transition duration-300 group-hover:-translate-y-1 group-hover:shadow-[0_26px_80px_rgba(31,38,51,0.14)]">
          <Image
            src={media.src}
            alt={media.alt}
            width={media.width}
            height={media.height}
            sizes="(max-width: 767px) 88vw, (max-width: 1199px) 45vw, 24vw"
            className="h-full w-full object-cover"
          />
        </div>
      </Link>
      <div className="mt-5 flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="line-clamp-2 min-h-8 text-xs font-bold tracking-[0.12em] text-[var(--graphite)] uppercase">
            {product.sourceMetadata.source} · {categoryName(product.category)}
          </p>
          <h3 className="mt-2 line-clamp-3 min-h-[4.125em] text-lg leading-snug font-semibold text-[var(--ink)]">
            <Link href={`/products/${product.handle}/`}>{product.title}</Link>
          </h3>
        </div>
        <p className="shrink-0 font-semibold text-[var(--ink)]">
          <Price amount={variant.price.amount} currency={variant.price.currency} />
        </p>
      </div>
      <p className="mt-2 text-sm text-[var(--graphite)]">
        {variant.inventoryStatus === "in-stock"
          ? "Ready to ship"
          : variant.inventoryStatus === "low-stock"
            ? "Low stock"
            : "Currently unavailable"}
      </p>
    </article>
  );
}
