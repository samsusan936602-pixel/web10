import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Container } from "@/src/components/ui/container";
import { siteConfig } from "@/src/config/site-config";
import { PaymentMethods } from "./payment-methods";

const exploreLinks = [
  ["All protection", "/collections/all/"],
  ["Shop by collection", "/#categories"],
  ["Protection guide", "/#guide"],
] as const;

const brandLinks = [
  ["Our promise", "/#about"],
  ["Protection-only catalog", "/#guide"],
] as const;

const helpLinks = [
  ["Protection guide", "/protection-guide/"],
  ["Contact", "/contact/"],
  ["FAQ", "/faq/"],
  ["Shipping", "/policies/shipping/"],
  ["Returns & refunds", "/policies/returns/"],
  ["Track order", "/track-order/"],
] as const;

const accountLinks = [
  ["Sign in", "/login/"],
  ["Create account", "/register/"],
  ["Account overview", "/account/"],
  ["Cart", "/cart/"],
] as const;

const policyLinks = [
  ["Policy center", "/policies/"],
  ["Privacy", "/policies/privacy/"],
  ["Terms", "/policies/terms/"],
  ["Orders & cancellations", "/policies/orders-cancellations/"],
  ["Payment & security", "/policies/payment-security/"],
  ["Returns & refunds", "/policies/returns/"],
  ["Accessibility", "/policies/accessibility/"],
  ["Privacy choices", "/privacy-choices/"],
] as const;

function FooterNavigation({
  label,
  links,
}: {
  label: string;
  links: ReadonlyArray<readonly [string, string]>;
}) {
  return (
    <nav aria-label={label} className="grid content-start gap-3 text-sm">
      <strong className="mb-2 text-xs tracking-[0.14em] text-[var(--graphite)] uppercase">
        {label}
      </strong>
      {links.map(([linkLabel, href]) => (
        <Link key={`${label}-${href}`} href={href} className="hover:underline">
          {linkLabel}
        </Link>
      ))}
    </nav>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--archive-line)] bg-[#f0ede5] text-[var(--ink)]">
      <section className="border-b border-[var(--archive-line)] bg-[var(--archive-clay)]">
        <Container className="grid gap-6 py-10 md:grid-cols-[0.8fr_1.2fr] md:items-center">
          <div>
            <p className="font-display text-4xl">Notes from the archive.</p>
            <p className="mt-2 text-sm text-[var(--graphite)]">
              Product insights, protection tips and catalog updates.
            </p>
          </div>
          <form className="flex flex-col gap-3 sm:flex-row" action="/#newsletter">
            <label className="sr-only" htmlFor="newsletter-email">Email address</label>
            <input
              id="newsletter-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="Email address"
              className="min-h-12 flex-1 rounded-full border border-[var(--ink)]/20 bg-white px-5"
            />
            <button className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--ultraviolet)] px-6 font-bold text-white">
              Subscribe <ArrowRight aria-hidden="true" size={16} />
            </button>
          </form>
        </Container>
      </section>
      <Container className="grid gap-12 py-14 sm:grid-cols-2 lg:grid-cols-[1.25fr_repeat(5,0.75fr)] lg:py-16">
        <div className="max-w-sm">
          <Link href="/" className="text-xl font-extrabold tracking-[0.2em]">
            VAULTED
          </Link>
          <p className="mt-5 text-sm leading-7 text-[var(--graphite)]">
            Real storage and protection products for cards, comics, coins and stamps. No random
            packs, blind boxes, breaks or collectibles.
          </p>
          <address className="mt-5 text-xs leading-6 text-[var(--graphite)] not-italic">
            <strong className="block text-[var(--ink)]">{siteConfig.legalEntity}</strong>
            <span className="block">{siteConfig.businessAddress}</span>
            {siteConfig.supportEmail ? (
              <a className="block underline underline-offset-2" href={`mailto:${siteConfig.supportEmail}`}>
                {siteConfig.supportEmail}
              </a>
            ) : null}
          </address>
        </div>
        <FooterNavigation label="Explore" links={exploreLinks} />
        <FooterNavigation label="Help" links={helpLinks} />
        <FooterNavigation label="Account" links={accountLinks} />
        <FooterNavigation label="Brand" links={brandLinks} />
        <FooterNavigation label="Policies" links={policyLinks} />
      </Container>
      <Container className="grid gap-6 border-t border-[var(--ink)]/15 py-7 text-xs text-[var(--graphite)] lg:grid-cols-[minmax(18rem,1fr)_auto_minmax(18rem,1fr)] lg:items-center">
        <p>© 2026 VAULTED. All rights reserved. · United States (USD).</p>
        <PaymentMethods />
        <Link
          href="#main-content"
          className="inline-flex items-center gap-2 font-bold text-[var(--ink)] lg:justify-self-end"
        >
          Back to top <ArrowUpRight aria-hidden="true" size={15} />
        </Link>
      </Container>
    </footer>
  );
}
