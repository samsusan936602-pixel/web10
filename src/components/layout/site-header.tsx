import Link from "next/link";
import { UserRound } from "lucide-react";
import { storefrontCategories } from "@/src/catalog/storefront";
import { Container } from "@/src/components/ui/container";
import { CartLink } from "./cart-link";
import { MobileNavigation } from "./mobile-navigation";
import { SiteSearchForm } from "./site-search-form";

export function SiteHeader() {
  return (
    <header className="relative z-30 border-b border-[var(--archive-line)] bg-white text-[var(--ink)]">
      <div className="border-b border-[var(--archive-line)] bg-[var(--archive-sage)]">
        <Container className="flex min-h-9 items-center justify-between gap-4 text-[11px] font-semibold tracking-[0.02em]">
          <p>Source-authorized protection gear · No collectibles or chance products</p>
          <nav aria-label="Services" className="hidden items-center gap-5 md:flex">
            <span>United States · USD</span>
            <Link href="/contact/" className="hover:underline">Support</Link>
            <Link href="/track-order/" className="hover:underline">Track order</Link>
          </nav>
        </Container>
      </div>
      <Container className="grid min-h-20 grid-cols-[auto_1fr_auto] items-center gap-x-4 gap-y-3 py-3 md:gap-7 md:py-0">
        <Link href="/" className="text-lg font-extrabold tracking-[0.22em] md:text-xl">
          VAULTED
        </Link>
        <SiteSearchForm className="order-3 col-span-3 w-full md:order-none md:col-span-1 md:max-w-xl md:justify-self-center" />
        <div className="ml-auto flex items-center gap-1">
          <Link
            href="/collections/all/"
            className="hidden min-h-11 items-center rounded-full bg-[var(--ultraviolet)] px-5 text-sm font-bold text-white xl:inline-flex"
          >
            Shop protection
          </Link>
          <Link
            href="/login/"
            className="hidden min-h-11 items-center gap-2 rounded-full px-3 text-sm font-semibold hover:bg-[var(--warm-white)] sm:inline-flex"
          >
            <UserRound aria-hidden="true" size={18} strokeWidth={1.7} />
            Sign in
          </Link>
          <CartLink />
          <MobileNavigation />
        </div>
      </Container>
      <div className="hidden border-t border-[var(--archive-line)] lg:block">
        <Container>
          <nav aria-label="Primary" className="flex min-h-12 items-center gap-7 text-xs font-semibold">
            <Link href="/collections/all/" className="hover:underline">All protection</Link>
            <Link href="/#categories" className="hover:underline">Categories</Link>
            {storefrontCategories.map((category) => (
              <Link
                key={category.id}
                href={`/collections/all/#${category.id}`}
                className="hover:underline"
              >
                {category.name}
              </Link>
            ))}
            <Link href="/protection-guide/" className="ml-auto hover:underline">
              Protection guide
            </Link>
            <Link href="/#about" className="hover:underline">About</Link>
          </nav>
        </Container>
      </div>
    </header>
  );
}
