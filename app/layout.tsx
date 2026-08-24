import "@fontsource/instrument-serif";
import "@fontsource-variable/manrope";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SiteFooter } from "@/src/components/layout/site-footer";
import { SiteHeader } from "@/src/components/layout/site-header";
import { ConsentBanner } from "@/src/components/privacy/consent-banner";

export const metadata: Metadata = {
  title: { default: "VAULTED", template: "%s | VAULTED" },
  description: "Storage and display gear for cards, comics and collectibles.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to main content
        </a>
        <SiteHeader />
        <div id="main-content" tabIndex={-1}>
          {children}
        </div>
        <SiteFooter />
        <ConsentBanner />
      </body>
    </html>
  );
}
