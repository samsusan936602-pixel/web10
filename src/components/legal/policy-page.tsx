import Link from "next/link";
import type { Policy } from "@/src/legal/policies";
import { Container } from "@/src/components/ui/container";

export function PolicyPage({ policy }: { policy: Policy }) {
  return (
    <main className="bg-[var(--paper-white)] py-14 md:py-20">
      <Container className="grid gap-12 lg:grid-cols-[0.72fr_1.28fr]">
        <header>
          <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">
            Customer policy
          </p>
          <h1 className="mt-4 text-6xl leading-[0.95] tracking-[-0.045em] md:text-8xl">
            {policy.title}
          </h1>
          <p className="mt-5 leading-7 text-[var(--graphite)]">{policy.summary}</p>
          <p className="mt-5 text-xs font-bold text-[var(--graphite)]">
            Effective {policy.effectiveDate}
          </p>
          <Link href="/policies/" className="mt-7 inline-block text-sm font-bold underline underline-offset-4">
            View all policies
          </Link>
        </header>
        <div className="border-t border-[var(--archive-line)]">
          {policy.sections.map((section) => (
            <section key={section.heading} className="border-b border-[var(--archive-line)] py-8">
              <h2 className="text-3xl">{section.heading}</h2>
              <div className="mt-4 grid gap-4">
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="max-w-3xl leading-7 text-[var(--graphite)]">{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </Container>
    </main>
  );
}
