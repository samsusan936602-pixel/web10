import "@fontsource/instrument-serif";
import "@fontsource-variable/manrope";
import "./globals.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "VAULTED", template: "%s | VAULTED" },
  description: "Storage and display gear for cards, comics and collectibles.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
