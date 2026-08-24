import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "@/src/components/ui/container";

const steps = [
  ["01", "Know your item", "Identify material, format and any special details."],
  ["02", "Choose the right fit", "Compare exact dimensions and compatibility."],
  ["03", "Prepare with care", "Use clean hands and a clear working surface."],
  ["04", "Store with stability", "Avoid direct sunlight, moisture and pressure."],
  ["05", "Review and refresh", "Check protection periodically as needs change."],
] as const;

export function ProtectionProcess() {
  return (
    <section id="guide" aria-labelledby="process-title" className="bg-[var(--paper-white)] py-16 md:py-24">
      <Container>
        <div className="grid gap-8 lg:grid-cols-[0.65fr_1.35fr]">
          <div>
            <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">
              The protection guide
            </p>
            <h2 id="process-title" className="mt-4 max-w-md text-5xl leading-[0.98] tracking-[-0.04em] md:text-6xl">
              A simple process that preserves what matters.
            </h2>
            <Link href="/protection-guide/" className="mt-7 inline-flex items-center gap-2 text-sm font-bold">
              Read the full guide <ArrowRight aria-hidden="true" size={16} />
            </Link>
          </div>
          <ol className="grid gap-0 border-t border-[var(--archive-line)] md:grid-cols-5">
            {steps.map(([number, title, copy]) => (
              <li key={number} className="border-b border-[var(--archive-line)] py-6 md:border-r md:px-5 md:first:pl-0 md:last:border-r-0 md:last:pr-0">
                <span className="inline-grid size-8 place-items-center rounded-full border border-[var(--archive-line)] text-xs font-bold">
                  {number}
                </span>
                <h3 className="mt-5 font-bold">{title}</h3>
                <p className="mt-3 text-xs leading-5 text-[var(--graphite)]">{copy}</p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
