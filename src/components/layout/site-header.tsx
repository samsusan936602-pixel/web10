import Link from "next/link";
import { Container } from "@/src/components/ui/container";
import { MobileNavigation } from "./mobile-navigation";

const primaryLinks = [
  ["Shop", "/collections/all/"],
  ["Collections", "/collections/"],
  ["Protection Guide", "/guides/protection/"],
  ["Journal", "/journal/"],
] as const;

export function SiteHeader() {
  return (
    <header className="bg-[var(--obsidian)] text-[var(--warm-white)]">
      <p className="border-b border-white/10 py-2 text-center text-xs">
        Protection gear only. No random packs.
      </p>
      <Container className="flex min-h-20 items-center justify-between gap-2">
        <Link href="/" className="text-xl font-bold tracking-[0.18em]">
          VAULTED
        </Link>
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {primaryLinks.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <nav
          aria-label="Utilities"
          className="flex items-center gap-2 text-sm md:gap-4 md:text-base"
        >
          <Link href="/search/">Search</Link>
          <Link href="/account/" className="hidden md:inline">
            Account
          </Link>
          <Link href="/cart/">
            Cart <span aria-label="0 items">(0)</span>
          </Link>
        </nav>
        <MobileNavigation />
      </Container>
    </header>
  );
}
