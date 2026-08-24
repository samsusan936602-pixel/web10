import { PrivacyChoicesForm } from "@/src/components/privacy/privacy-choices-form";
import { Container } from "@/src/components/ui/container";

export default function PrivacyChoicesPage() {
  return (
    <main className="bg-[var(--paper-white)] py-14 md:py-20">
      <Container>
        <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">Privacy control</p>
        <h1 className="mt-4 text-6xl tracking-[-0.045em] md:text-8xl">Your Privacy Choices</h1>
        <p className="mt-6 max-w-2xl leading-7 text-[var(--graphite)]">
          Manage optional technology preferences stored in this browser. The
          storefront does not currently connect analytics or advertising services.
        </p>
        <PrivacyChoicesForm />
      </Container>
    </main>
  );
}
