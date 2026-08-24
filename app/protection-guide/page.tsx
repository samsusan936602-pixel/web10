import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { storefrontCategories } from "@/src/catalog/storefront";
import { Container } from "@/src/components/ui/container";

const principles = [
  ["Measure before choosing", "Record the protected object's width, height and depth. Include any existing sleeve, slab or backing board that remains in use."],
  ["Read the material record", "Use the published materials and protection features as evidence. Avoid assuming a broad performance claim that is not in the product record."],
  ["Match access to storage", "Binders suit regular viewing, rigid holders add structure, and resealable formats support controlled access."],
  ["Follow warnings and care", "Review care instructions and warnings on every product page before long-term storage or display."],
] as const;

export default function ProtectionGuidePage() {
  return (
    <main className="bg-[var(--paper-white)]">
      <section className="border-b border-[var(--archive-line)] bg-[var(--archive-sage)] py-16 md:py-24">
        <Container>
          <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">Protection guide</p>
          <h1 className="mt-4 max-w-5xl text-6xl leading-[0.9] tracking-[-0.05em] md:text-9xl">Protect with evidence, not assumptions.</h1>
          <p className="mt-7 max-w-2xl text-lg leading-8 text-[var(--graphite)]">
            Start with the item, confirm the fit, understand the material and
            choose a format that supports how the collection is accessed.
          </p>
        </Container>
      </section>
      <Container className="grid gap-12 py-16 lg:grid-cols-[0.65fr_1.35fr] lg:py-24">
        <h2 className="text-5xl">Measure before choosing</h2>
        <div className="grid border-t border-[var(--archive-line)] md:grid-cols-2">
          {principles.map(([title, copy]) => (
            <article key={title} className="border-b border-[var(--archive-line)] py-7 md:odd:pr-8 md:even:border-l md:even:pl-8">
              <h3 className="text-2xl">{title}</h3>
              <p className="mt-3 leading-7 text-[var(--graphite)]">{copy}</p>
            </article>
          ))}
        </div>
      </Container>
      <section className="border-t border-[var(--archive-line)] bg-[var(--warm-white)] py-16">
        <Container>
          <h2 className="text-5xl">Continue by collection</h2>
          <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-5">
            {storefrontCategories.map((category) => (
              <Link key={category.id} href={`/collections/all/#${category.id}`} className="group border-t border-[var(--archive-line)] py-5 sm:px-4">
                <strong>{category.name}</strong>
                <ArrowRight aria-hidden="true" className="mt-4" size={17} />
              </Link>
            ))}
          </div>
        </Container>
      </section>
    </main>
  );
}
