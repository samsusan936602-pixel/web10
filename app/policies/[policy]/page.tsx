import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PolicyPage } from "@/src/components/legal/policy-page";
import { policies, policySlugs, type PolicySlug } from "@/src/legal/policies";

export function generateStaticParams() {
  return policySlugs.map((policy) => ({ policy }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ policy: string }>;
}): Promise<Metadata> {
  const slug = (await params).policy as PolicySlug;
  return policies[slug] ? { title: policies[slug].title, description: policies[slug].summary } : {};
}

export default async function PolicyRoute({
  params,
}: {
  params: Promise<{ policy: string }>;
}) {
  const slug = (await params).policy as PolicySlug;
  const policy = policies[slug];
  if (!policy) notFound();
  return <PolicyPage policy={policy} />;
}
