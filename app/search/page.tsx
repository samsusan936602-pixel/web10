import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchClient } from "@/src/components/search/search-client";

export const metadata: Metadata = {
  title: "Search",
  description: "Search the VAULTED catalog of collectible protection and storage supplies.",
};

export default function SearchPage() {
  return (
    <Suspense fallback={<main className="min-h-[60vh] bg-[var(--paper-white)]" aria-busy="true" />}>
      <SearchClient />
    </Suspense>
  );
}
