import Link from "next/link";
import { BookOpen, PackageCheck, RefreshCw, ShieldCheck } from "lucide-react";
import { Container } from "@/src/components/ui/container";

const services = [
  [ShieldCheck, "Source-authorized", "Approved source records and localized media support every published listing.", "/#about"],
  [PackageCheck, "Packed with care", "Orders are prepared in 1–3 business days with protective packaging.", "/policies/shipping/"],
  [BookOpen, "Protection guidance", "Compatibility, care and warning information stays close to every product.", "/protection-guide/"],
  [RefreshCw, "7-day returns", "Eligible return requests may be submitted within 7 calendar days after delivery.", "/policies/returns/"],
] as const;

export function TrustServices() {
  return (
    <section id="about" aria-label="Trust and service" className="border-y border-[var(--archive-line)] bg-[var(--warm-white)]">
      <Container className="grid sm:grid-cols-2 lg:grid-cols-4">
        {services.map(([Icon, title, copy, href]) => (
          <article key={title} className="border-b border-[var(--archive-line)] py-8 sm:px-6 lg:border-r lg:border-b-0 lg:first:pl-0 lg:last:border-r-0 lg:last:pr-0">
            <Icon aria-hidden="true" size={23} strokeWidth={1.6} />
            <h2 className="mt-5 text-lg font-bold">{title}</h2>
            <p className="mt-3 text-xs leading-5 text-[var(--graphite)]">{copy}</p>
            <Link href={href} className="mt-4 inline-block text-xs font-bold underline underline-offset-4">
              Learn more
            </Link>
          </article>
        ))}
      </Container>
    </section>
  );
}
