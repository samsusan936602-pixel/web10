import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/src/components/ui/container";
import { policies, policySlugs } from "@/src/legal/policies";

export default function PolicyCenterPage() {
  return (
    <main className="bg-[var(--paper-white)] py-14 md:py-20">
      <Container>
        <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">Trust center</p>
        <h1 className="mt-4 text-6xl tracking-[-0.045em] md:text-8xl">Policies & customer care</h1>
        <p className="mt-6 max-w-2xl leading-7 text-[var(--graphite)]">
          Review the terms that govern orders, delivery, returns, payments,
          privacy and use of the VAULTED storefront.
        </p>
        <div className="mt-12 grid border-t border-[var(--archive-line)] md:grid-cols-2">
          {policySlugs.map((slug) => {
            const policy = policies[slug];
            return (
              <Link key={slug} href={`/policies/${slug}/`} className="group border-b border-[var(--archive-line)] py-7 md:odd:pr-8 md:even:border-l md:even:pl-8">
                <h2 className="text-3xl">{policy.title}</h2>
                <p className="mt-3 text-sm leading-6 text-[var(--graphite)]">{policy.summary}</p>
                <ArrowRight aria-hidden="true" className="mt-5 transition-transform group-hover:translate-x-1" size={18} />
              </Link>
            );
          })}
        </div>
      </Container>
    </main>
  );
}
