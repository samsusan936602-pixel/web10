import { DemoContactForm } from "@/src/components/help/demo-contact-form";
import { Container } from "@/src/components/ui/container";
import { siteConfig } from "@/src/config/site-config";

export default function ContactPage() {
  return (
    <main className="bg-[var(--paper-white)] py-14 md:py-20">
      <Container>
        <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">Help</p>
        <h1 className="mt-4 text-6xl tracking-[-0.045em] md:text-8xl">Contact</h1>
        <p className="mt-6 max-w-2xl leading-7 text-[var(--graphite)]">
          Contact VAULTED for product compatibility, order, delivery, return,
          accessibility or intellectual-property questions.
        </p>
        <address className="mt-6 max-w-2xl border-l-2 border-[var(--ultraviolet)] pl-5 text-sm leading-7 text-[var(--graphite)] not-italic">
          <strong className="block text-[var(--ink)]">{siteConfig.legalEntity}</strong>
          <span className="block">{siteConfig.businessAddress}</span>
          {siteConfig.supportEmail ? (
            <a className="font-semibold text-[var(--ink)] underline underline-offset-4" href={`mailto:${siteConfig.supportEmail}`}>
              {siteConfig.supportEmail}
            </a>
          ) : null}
        </address>
        <DemoContactForm />
      </Container>
    </main>
  );
}
