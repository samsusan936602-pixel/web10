import Image from "next/image";
import { Box, Ruler, ShieldCheck } from "lucide-react";
import type { catalog } from "@/src/data/catalog";

type Product = (typeof catalog)[number];

export function MaterialStory({ product }: { product: Product }) {
  const media = product.media[0];
  const notes = [
    [ShieldCheck, "Archival context", "Review recorded material and care details before choosing long-term contact."],
    [Ruler, "Exact fit", "Match the protected item to published dimensions, capacity and compatibility."],
    [Box, "Clarity and access", "Choose the closure and storage format for how often the collection is handled."],
  ] as const;

  return (
    <section aria-labelledby="materials-title" className="grid bg-[var(--archive-sage)] lg:grid-cols-[0.9fr_1.1fr]">
      <div className="relative min-h-[420px] overflow-hidden bg-white lg:min-h-[620px]">
        <Image
          src={media.src}
          alt={media.alt}
          width={media.width}
          height={media.height}
          sizes="(max-width: 1023px) 100vw, 45vw"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </div>
      <div className="px-6 py-16 md:px-12 lg:flex lg:flex-col lg:justify-center lg:px-16">
        <p className="text-xs font-bold tracking-[0.14em] text-[var(--graphite)] uppercase">
          Objects deserve the right environment
        </p>
        <h2 id="materials-title" className="mt-4 max-w-xl text-5xl leading-[0.95] tracking-[-0.04em] md:text-7xl">
          Materials. Compatibility. Confidence.
        </h2>
        <p className="mt-6 max-w-2xl leading-7 text-[var(--graphite)]">
          Every listing keeps its source-published fit, material, capacity,
          care and warning details together, so protection decisions begin
          with evidence rather than broad promises.
        </p>
        <div className="mt-10 grid gap-8 border-t border-[var(--ink)]/15 pt-8 md:grid-cols-3">
          {notes.map(([Icon, title, copy]) => (
            <article key={title}>
              <Icon aria-hidden="true" size={22} strokeWidth={1.6} />
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-[var(--graphite)]">{copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
