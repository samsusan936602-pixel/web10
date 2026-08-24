import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Layers3, Ruler, ShieldCheck } from "lucide-react";
import type { catalog } from "@/src/data/catalog";
import { Container } from "@/src/components/ui/container";

type Product = (typeof catalog)[number];

export function ArchiveHero({ products }: { products: readonly Product[] }) {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="border-b border-[var(--archive-line)] bg-[var(--paper-white)]"
    >
      <Container className="grid min-h-[620px] gap-12 py-14 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:py-16">
        <div className="max-w-xl">
          <p className="text-xs font-bold tracking-[0.16em] text-[var(--ultraviolet)] uppercase">
            Archival-minded protection
          </p>
          <h1
            id="home-hero-title"
            className="mt-5 text-[clamp(4rem,7.2vw,7rem)] leading-[0.88] tracking-[-0.055em]"
          >
            The archive starts with protection.
          </h1>
          <p className="mt-7 max-w-lg text-base leading-7 text-[var(--graphite)] md:text-lg md:leading-8">
            Source-authorized storage for the things collectors care about.
            Start with fit, understand the material, and choose a system made
            for how your collection is handled.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/collections/all/"
              className="inline-flex min-h-12 items-center gap-3 rounded-full bg-[var(--ultraviolet)] px-6 py-3 text-sm font-bold text-white"
            >
              Shop protection <ArrowRight aria-hidden="true" size={17} />
            </Link>
            <Link
              href="/protection-guide/"
              className="inline-flex min-h-12 items-center rounded-full border border-[var(--archive-line)] bg-white px-6 py-3 text-sm font-bold"
            >
              Explore the guide
            </Link>
          </div>
          <ul className="mt-8 grid gap-3 text-xs font-semibold text-[var(--graphite)] sm:grid-cols-3">
            <li className="flex items-center gap-2">
              <ShieldCheck aria-hidden="true" size={17} />
              Source-authorized
            </li>
            <li className="flex items-center gap-2">
              <Ruler aria-hidden="true" size={17} />
              Fit documented
            </li>
            <li className="flex items-center gap-2">
              <Layers3 aria-hidden="true" size={17} />
              Protection only
            </li>
          </ul>
        </div>

        <div className="grid grid-cols-12 items-end gap-3 rounded-[2rem] bg-[#eee9df] p-5 md:p-8">
          {products.slice(0, 3).map((product, index) => {
            const media = product.media[0];
            const spans = [
              "col-span-5 aspect-[4/5]",
              "col-span-4 mb-8 aspect-[3/4]",
              "col-span-3 mb-3 aspect-[3/5]",
            ];
            return (
              <Link
                key={product.id}
                href={`/products/${product.handle}/`}
                className={`relative overflow-hidden rounded-[1.25rem] border border-[var(--archive-line)] bg-white ${spans[index]}`}
              >
                <Image
                  src={media.src}
                  alt={media.alt}
                  width={media.width}
                  height={media.height}
                  priority
                  sizes="(max-width: 1023px) 35vw, 25vw"
                  className="h-full w-full object-cover"
                />
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
