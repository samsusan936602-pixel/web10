import Link from "next/link";
import { Container } from "@/src/components/ui/container";

const customerServiceLinks = [
  ["Shipping & Delivery", "/policies/shipping/"],
  ["Returns & Refunds", "/policies/returns/"],
  ["Contact Us", "/contact/"],
] as const;

const legalLinks = [
  ["Policy Center", "/policies/"],
  ["Privacy Policy", "/policies/privacy/"],
  ["Your Privacy Choices", "/privacy-choices/"],
  ["Accessibility", "/policies/accessibility/"],
] as const;

export function SiteFooter() {
  return (
    <footer className="bg-[var(--obsidian)] py-16 text-[var(--warm-white)]">
      <Container className="grid gap-10 md:grid-cols-3">
        <div className="space-y-3">
          <strong className="tracking-[0.18em]">VAULTED</strong>
          <p>
            Storage &amp; display gear for cards, comics &amp; collectibles.
          </p>
        </div>
        <nav aria-label="Customer service" className="grid content-start gap-3">
          <strong>Customer service</strong>
          {customerServiceLinks.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <nav aria-label="Legal" className="grid content-start gap-3">
          <strong>Legal</strong>
          {legalLinks.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
      </Container>
    </footer>
  );
}
