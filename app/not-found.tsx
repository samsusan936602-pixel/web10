import Link from "next/link";
import { Container } from "@/src/components/ui/container";

export default function NotFoundPage() {
  return (
    <main className="bg-[var(--paper-white)] py-20 md:py-28">
      <Container>
        <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">404</p>
        <h1 className="mt-4 text-6xl tracking-[-0.045em] md:text-8xl">Page not found</h1>
        <p className="mt-6 max-w-xl leading-7 text-[var(--graphite)]">
          The address may have changed or the page may no longer be available.
          Continue shopping, search the catalog or return to the protection guide.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/collections/all/" className="rounded-full bg-[var(--ultraviolet)] px-6 py-3 font-bold text-white">All protection</Link>
          <Link href="/search/" className="rounded-full border border-[var(--archive-line)] px-6 py-3 font-bold">Search</Link>
          <Link href="/protection-guide/" className="rounded-full border border-[var(--archive-line)] px-6 py-3 font-bold">Protection guide</Link>
        </div>
      </Container>
    </main>
  );
}
