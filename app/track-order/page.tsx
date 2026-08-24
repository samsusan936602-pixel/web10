import { DemoTrackingForm } from "@/src/components/help/demo-tracking-form";
import { Container } from "@/src/components/ui/container";

export default function TrackOrderPage() {
  return (
    <main className="bg-[var(--warm-white)] py-14 md:py-20">
      <Container>
        <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">Delivery help</p>
        <h1 className="mt-4 text-6xl tracking-[-0.045em] md:text-8xl">Track order</h1>
        <p className="mt-6 max-w-2xl leading-7 text-[var(--graphite)]">
          Enter the order reference and email address from your confirmation
          to check the latest shipment status.
        </p>
        <DemoTrackingForm />
      </Container>
    </main>
  );
}
