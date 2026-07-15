import { XMLParser } from "fast-xml-parser";

import type { SourceRegistryEntry } from "@/src/catalog/research-schema";

import {
  type DiscoveryFetcher,
  validateDiscoveryUrl,
  validateSitemapDiscoveryUrl,
} from "./fetcher";
import { isAllowedByRobots, type RobotsPolicy } from "./robots";

type SitemapOptions = {
  maxDepth?: number;
  maxUrls?: number;
};

type SitemapNode = { loc?: unknown };
type SitemapDocument = {
  sitemapindex?: { sitemap?: SitemapNode | SitemapNode[] };
  urlset?: { url?: SitemapNode | SitemapNode[] };
};

const parser = new XMLParser({
  trimValues: true,
  processEntities: true,
  removeNSPrefix: true,
});

function asNodes(value: SitemapNode | SitemapNode[] | undefined) {
  if (value === undefined) return [];
  return Array.isArray(value) ? value : [value];
}

function locations(nodes: SitemapNode[]) {
  return nodes
    .map((node) => node.loc)
    .filter((location): location is string => typeof location === "string")
    .sort();
}

function tryValidatedUrl(value: string, origin: string) {
  try {
    return validateDiscoveryUrl(value, origin);
  } catch {
    return null;
  }
}

function tryValidatedSitemapUrl(value: string, origin: string) {
  try {
    return validateSitemapDiscoveryUrl(value, origin);
  } catch {
    return null;
  }
}

export async function discoverProductUrls(
  source: SourceRegistryEntry,
  robots: RobotsPolicy,
  fetcher: DiscoveryFetcher,
  options: SitemapOptions = {},
) {
  const maxDepth = options.maxDepth ?? 3;
  const maxUrls = options.maxUrls ?? 2_000;
  const patterns = source.productPathPatterns.map(
    (pattern) => new RegExp(pattern),
  );
  const work = new Set<string>();
  const queue: Array<{ depth: number; url: URL }> = [];
  const products = new Set<string>();

  function reserveSitemap(rawUrl: string, depth: number) {
    if (depth > maxDepth || work.size >= maxUrls) return;
    const url = tryValidatedSitemapUrl(rawUrl, source.origin);
    if (!url || work.has(url.href)) return;
    work.add(url.href);
    queue.push({ depth, url });
    queue.sort(
      (a, b) => a.depth - b.depth || a.url.href.localeCompare(b.url.href),
    );
  }

  for (const sitemapUrl of [
    ...source.sitemapUrls,
    ...robots.sitemapUrls,
  ].sort()) {
    reserveSitemap(sitemapUrl, 0);
  }

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) break;
    const xml = await fetcher.text(current.url, { kind: "sitemap" });
    const document = parser.parse(xml) as SitemapDocument;

    if (document.sitemapindex) {
      if (current.depth >= maxDepth) continue;
      for (const location of locations(
        asNodes(document.sitemapindex.sitemap),
      )) {
        reserveSitemap(location, current.depth + 1);
      }
      continue;
    }

    for (const location of locations(asNodes(document.urlset?.url))) {
      if (work.size >= maxUrls) break;
      const url = tryValidatedUrl(location, source.origin);
      if (!url || work.has(url.href)) continue;
      work.add(url.href);

      if (!isAllowedByRobots(robots, url)) continue;
      if (!patterns.some((pattern) => pattern.test(url.pathname))) continue;
      products.add(url.href);
    }
  }

  return [...products].sort();
}
