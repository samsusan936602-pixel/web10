import { readFileSync, renameSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import {
  isDeniedProductPath,
  sourceRegistrySchema,
  type ResearchProduct,
  type SourceRegistryEntry,
} from "@/src/catalog/research-schema";

import { createDiscoveryFetcher } from "./fetcher";
import { parseProductPage } from "./html-product";
import { extractProductJsonLd } from "./json-ld";
import {
  deduplicateResearchProducts,
  normalizeResearchProduct,
  type NormalizationRejection,
} from "./normalize";
import { parseRobots } from "./robots";
import { discoverProductUrls } from "./sitemap";

const userAgent = "VAULTED-CatalogResearch/1.0";
const registryPath = resolve("data", "catalog", "source-registry.json");
const candidatesPath = resolve("data", "catalog", "research-candidates.json");
const reportPath = resolve("docs", "catalog-sources", "real-catalog-report.md");
const maxConsecutiveBlocks = 2;

export type DiscoveryArgs = {
  sourceIds: string[];
  maxProducts: number;
  productUrls: string[];
  mergeExisting: boolean;
};

export function parseDiscoveryArgs(
  argv: readonly string[],
  registry: readonly SourceRegistryEntry[],
): DiscoveryArgs {
  const knownIds = new Set(registry.map((source) => source.id));
  const sourceIds: string[] = [];
  const productUrls: string[] = [];
  let maxProducts = 100;
  let mergeExisting = false;

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--source") {
      const value = argv[index + 1];
      index += 1;
      if (!value || !knownIds.has(value)) {
        throw new Error(`Unknown source: ${value ?? "<missing>"}`);
      }
      if (sourceIds.includes(value)) {
        throw new Error(`Duplicate source: ${value}`);
      }
      sourceIds.push(value);
      continue;
    }
    if (argument === "--max-products") {
      const value = argv[index + 1];
      index += 1;
      if (!value || !/^\d+$/u.test(value)) {
        throw new Error("Invalid --max-products value");
      }
      const parsed = Number(value);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 500) {
        throw new Error("Invalid --max-products value: expected 1..500");
      }
      maxProducts = parsed;
      continue;
    }
    if (argument === "--product-url") {
      const value = argv[index + 1];
      index += 1;
      if (!value || productUrls.includes(value)) {
        throw new Error("Invalid or duplicate --product-url");
      }
      productUrls.push(value);
      continue;
    }
    if (argument === "--merge-existing") {
      mergeExisting = true;
      continue;
    }
    throw new Error(`Unknown argument: ${argument}`);
  }

  if (sourceIds.length === 0) {
    throw new Error("At least one --source <configured-id> is required");
  }
  for (const rawUrl of productUrls) {
    let url: URL;
    try {
      url = new URL(rawUrl);
    } catch {
      throw new Error(`Invalid --product-url: ${rawUrl}`);
    }
    const source = registry.find(
      (candidate) =>
        sourceIds.includes(candidate.id) && candidate.origin === url.origin,
    );
    if (
      !source ||
      isDeniedProductPath(url.pathname) ||
      !source.productPathPatterns.some((pattern) => new RegExp(pattern).test(url.pathname))
    ) {
      throw new Error(`Unapproved --product-url: ${rawUrl}`);
    }
  }
  return { sourceIds, maxProducts, productUrls, mergeExisting };
}

type ExportInput = {
  accepted: readonly ResearchProduct[];
  rejected: readonly NormalizationRejection[];
  sources: readonly SourceRegistryEntry[];
  sourceNotes?: Record<string, readonly string[]>;
  generatedAt: string;
};

function compareStrings(left: string, right: string): number {
  if (left < right) return -1;
  if (left > right) return 1;
  return 0;
}

function sortedRejections(
  rejected: readonly NormalizationRejection[],
): NormalizationRejection[] {
  const byUrl = new Map<string, NormalizationRejection>();
  for (const record of rejected) {
    if (!byUrl.has(record.sourceUrl)) byUrl.set(record.sourceUrl, record);
  }
  return [...byUrl.values()].sort(
    (left, right) =>
      compareStrings(left.sourceUrl, right.sourceUrl) ||
      compareStrings(left.sku, right.sku),
  );
}

function rejectionSummary(
  rejected: readonly NormalizationRejection[],
): Record<string, number> {
  const counts = new Map<string, number>();
  for (const record of rejected) {
    for (const reason of record.reasons) {
      counts.set(reason, (counts.get(reason) ?? 0) + 1);
    }
  }
  return Object.fromEntries(
    [...counts.entries()].sort((left, right) =>
      compareStrings(left[0], right[0]),
    ),
  );
}

export function buildResearchExport(input: ExportInput): {
  candidatesJson: string;
  report: string;
} {
  const sourceById = new Map(
    input.sources.map((source) => [source.id, source]),
  );
  const accepted = deduplicateResearchProducts(input.accepted, input.sources);
  const rejected = sortedRejections(input.rejected);
  const summary = rejectionSummary(rejected);
  const notes = input.sourceNotes ?? {};

  const sortedSources = [...input.sources].sort((left, right) =>
    compareStrings(left.id, right.id),
  );
  const candidatesJson = `${JSON.stringify(
    {
      generatedAt: input.generatedAt,
      sources: sortedSources.map((source) => ({
        id: source.id,
        origin: source.origin,
        kind: source.kind,
        mediaRights: source.mediaRights,
        enabled: source.enabled,
        notes: [...(notes[source.id] ?? [])].sort(),
      })),
      accepted,
      rejected,
      rejectionSummary: summary,
    },
    null,
    2,
  )}\n`;

  const lines: string[] = [
    "# VAULTED Real Catalog Research Report",
    "",
    `Generated at: ${input.generatedAt}`,
    "",
    "Research-only export. Remote media URLs are recorded for rights review;",
    "no image is downloaded or published until commercial media rights are",
    "approved with documented evidence. Records with pending media rights are",
    "never publishable.",
    "",
    "## Sources",
    "",
    "| Source | Domain | Kind | Media rights | Enabled | Notes |",
    "| --- | --- | --- | --- | --- | --- |",
  ];
  for (const source of sortedSources) {
    const domain = new URL(source.origin).host;
    const noteText = [...(notes[source.id] ?? [])].sort().join("; ") || "-";
    lines.push(
      `| ${source.id} | ${domain} | ${source.kind} | ${source.mediaRights.status} | ${source.enabled ? "yes" : "no"} | ${noteText} |`,
    );
  }

  lines.push(
    "",
    "## Accepted research candidates",
    "",
    "| Source domain | Category | Brand | SKU | Factual completeness | Media rights | Publishable | Last verified |",
    "| --- | --- | --- | --- | --- | --- | --- | --- |",
  );
  for (const product of accepted) {
    const source = sourceById.get(product.sourceId);
    const domain = source ? new URL(source.origin).host : "unknown";
    const mediaStatus = source ? source.mediaRights.status : "unknown";
    lines.push(
      `| ${domain} | ${product.category} | ${product.brand} | ${product.sku} | complete | ${mediaStatus} | ${product.publishable ? "yes" : "no"} | ${product.fetchedAt} |`,
    );
  }

  lines.push(
    "",
    "## Rejected records",
    "",
    "| Source URL | SKU | Reasons |",
    "| --- | --- | --- |",
  );
  for (const record of rejected) {
    lines.push(
      `| ${record.sourceUrl} | ${record.sku || "-"} | ${record.reasons.join("; ")}${record.detail ? ` (${record.detail})` : ""} |`,
    );
  }

  lines.push(
    "",
    "## Rejection summary",
    "",
    "| Reason | Count |",
    "| --- | --- |",
  );
  for (const [reason, count] of Object.entries(summary)) {
    lines.push(`| ${reason} | ${count} |`);
  }
  lines.push("");

  return { candidatesJson, report: lines.join("\n") };
}

export function writeFileAtomically(path: string, content: string): void {
  mkdirSync(dirname(path), { recursive: true });
  const temporaryPath = `${path}.tmp-${process.pid}`;
  writeFileSync(temporaryPath, content, "utf8");
  renameSync(temporaryPath, path);
}

function isBlockedResponse(error: unknown): boolean {
  return (
    error instanceof Error && /Fetch failed: (?:403|429)/u.test(error.message)
  );
}

function sanitizedDetail(error: unknown): string {
  const message = error instanceof Error ? error.message : "unknown";
  return message.replace(/\s+/gu, " ").trim().slice(0, 160);
}

function jsonLdIdentity(html: string): {
  brand: string;
  title: string;
  sku: string;
} {
  try {
    const products = extractProductJsonLd(html);
    if (products.length === 1 && products[0]) {
      const { brand, title, sku } = products[0];
      return { brand, title, sku };
    }
  } catch {
    // fail-closed: identity stays unknown
  }
  return { brand: "", title: "", sku: "" };
}

async function withSingleRetry<T>(
  action: () => Promise<T>,
  delayMs: number,
): Promise<T> {
  try {
    return await action();
  } catch (error) {
    if (
      error instanceof Error &&
      /Fetch failed: (?:401|403|407|429|451)/u.test(error.message)
    ) {
      throw error;
    }
    await new Promise((resolve) => setTimeout(resolve, delayMs));
    return action();
  }
}

async function discoverSource(
  source: SourceRegistryEntry,
  maxProducts: number,
  directProductUrls: readonly string[],
  accepted: ResearchProduct[],
  rejected: NormalizationRejection[],
  notes: string[],
): Promise<void> {
  const robotsResponse = await withSingleRetry(
    () =>
      fetch(source.robotsUrl, {
        redirect: "manual",
        headers: { "User-Agent": userAgent },
        signal: AbortSignal.timeout(30_000),
      }),
    source.crawlDelayMs,
  );
  if (!robotsResponse.ok) {
    notes.push(`robots-unavailable-${robotsResponse.status}`);
    return;
  }
  const robots = parseRobots(await robotsResponse.text(), userAgent);
  const fetcher = createDiscoveryFetcher(source, robots);

  let productUrls = [...directProductUrls];
  if (productUrls.length > 0) {
    notes.push(`direct-product-urls-${productUrls.length}`);
  } else {
    try {
      productUrls = await withSingleRetry(
        () => discoverProductUrls(source, robots, fetcher),
        source.crawlDelayMs,
      );
    } catch (error) {
      notes.push(
        `sitemap-failed:${error instanceof Error ? error.message : "unknown"}`,
      );
      return;
    }
    notes.push(`sitemap-product-urls-${productUrls.length}`);
  }

  let parsedPages = 0;
  let consecutiveBlocks = 0;
  for (const productUrl of productUrls) {
    if (parsedPages >= maxProducts) {
      notes.push("max-products-reached");
      break;
    }
    let html: string;
    try {
      html = await fetcher.text(new URL(productUrl));
      consecutiveBlocks = 0;
    } catch (error) {
      if (isBlockedResponse(error)) {
        consecutiveBlocks += 1;
        if (consecutiveBlocks >= maxConsecutiveBlocks) {
          notes.push("stopped-after-repeated-blocks");
          break;
        }
      }
      rejected.push({
        status: "rejected",
        sourceId: source.id,
        sourceUrl: productUrl,
        brand: "",
        title: "",
        sku: "",
        reasons: ["fetch-failed"],
      });
      continue;
    }
    parsedPages += 1;

    let raw: unknown;
    try {
      raw = parseProductPage({
        sourceId: source.id,
        sourceUrl: productUrl,
        html,
        fetchedAt: new Date().toISOString(),
      });
    } catch (error) {
      rejected.push({
        status: "rejected",
        sourceId: source.id,
        sourceUrl: productUrl,
        ...jsonLdIdentity(html),
        reasons: ["parse-failed"],
        detail: sanitizedDetail(error),
      });
      continue;
    }

    const result = normalizeResearchProduct(raw, source);
    if (result.status === "accepted") {
      accepted.push(result.product);
    } else {
      rejected.push(result);
    }
  }
}

async function main(): Promise<void> {
  const registry = sourceRegistrySchema.parse(
    JSON.parse(readFileSync(registryPath, "utf8")),
  );
  const args = parseDiscoveryArgs(process.argv.slice(2), registry);

  let accepted: ResearchProduct[] = [];
  let rejected: NormalizationRejection[] = [];
  const sourceNotes: Record<string, string[]> = {};

  if (args.mergeExisting) {
    const existing = JSON.parse(readFileSync(candidatesPath, "utf8")) as {
      accepted?: ResearchProduct[];
      rejected?: NormalizationRejection[];
      sources?: Array<{ id?: string; notes?: string[] }>;
    };
    if (!Array.isArray(existing.accepted) || !Array.isArray(existing.rejected)) {
      throw new Error("Existing research export is invalid");
    }
    accepted = existing.accepted.filter(
      (product) => !args.sourceIds.includes(product.sourceId),
    );
    rejected = existing.rejected.filter(
      (record) => !args.sourceIds.includes(record.sourceId),
    );
    for (const source of existing.sources ?? []) {
      if (
        source.id &&
        !args.sourceIds.includes(source.id) &&
        Array.isArray(source.notes)
      ) {
        sourceNotes[source.id] = source.notes;
      }
    }
  }

  for (const sourceId of args.sourceIds) {
    const source = registry.find((entry) => entry.id === sourceId);
    if (!source) throw new Error(`Unknown source: ${sourceId}`);
    const notes: string[] = [];
    sourceNotes[sourceId] = notes;
    if (!source.enabled) {
      notes.push("source-disabled");
      continue;
    }
    console.log(`Discovering ${sourceId} (${source.origin})...`);
    try {
      await discoverSource(
        source,
        args.maxProducts,
        args.productUrls.filter((url) => new URL(url).origin === source.origin),
        accepted,
        rejected,
        notes,
      );
    } catch (error) {
      notes.push(
        `source-failed:${error instanceof Error ? error.message : "unknown"}`,
      );
    }
    console.log(
      `  ${sourceId}: accepted=${accepted.filter((p) => p.sourceId === sourceId).length} rejected=${rejected.filter((r) => r.sourceId === sourceId).length} notes=${notes.join(",")}`,
    );
  }

  const output = buildResearchExport({
    accepted,
    rejected,
    sources: registry,
    sourceNotes,
    generatedAt: new Date().toISOString(),
  });
  writeFileAtomically(candidatesPath, output.candidatesJson);
  writeFileAtomically(reportPath, output.report);
  console.log(
    `Export written: accepted=${JSON.parse(output.candidatesJson).accepted.length} rejected=${JSON.parse(output.candidatesJson).rejected.length}`,
  );
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  main().catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  });
}
