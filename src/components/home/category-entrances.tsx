import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { storefrontCategories } from "@/src/catalog/storefront";

export function CategoryEntrances() {
  return (
    <section id="categories" aria-label="Shop by collection" className="border-b border-[var(--archive-line)] bg-[var(--warm-white)]">
      <div className="mx-auto grid max-w-[1440px] sm:grid-cols-2 xl:grid-cols-5">
        {storefrontCategories.map((category, index) => {
          const Icon = category.icon;
          return (
            <Link
              key={category.id}
              href={`/collections/all/#${category.id}`}
              aria-label={category.name}
              data-testid="category-entry"
              data-category-layout="aligned"
              className="category-entry group grid min-h-[330px] border-b border-[var(--archive-line)] p-6 sm:border-r xl:min-h-[370px] xl:border-b-0"
            >
              <div className="flex items-center justify-between">
                <Icon aria-hidden="true" className="text-[var(--ultraviolet)]" size={24} strokeWidth={1.6} />
                <span className="text-xs text-[var(--graphite)]">0{index + 1}</span>
              </div>
              <h2 className="self-end text-3xl leading-[1.02] tracking-[-0.035em]">
                {category.name}
              </h2>
              <p className="text-sm leading-6 text-[var(--graphite)]">
                {category.description}
              </p>
              <ArrowRight aria-hidden="true" className="self-end transition-transform group-hover:translate-x-1" size={18} />
            </Link>
          );
        })}
      </div>
    </section>
  );
}
