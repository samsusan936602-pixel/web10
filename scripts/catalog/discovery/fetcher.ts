import type { SourceRegistryEntry } from "@/src/catalog/research-schema";
import { isDeniedProductPath } from "@/src/catalog/research-schema";

import { isAllowedByRobots, type RobotsPolicy } from "./robots";

const userAgent = "VAULTED-CatalogResearch/1.0";

export type DiscoveryFetcher = {
  text(url: URL, options?: { kind?: "product" | "sitemap" }): Promise<string>;
};

type FetcherDependencies = {
  fetch?: typeof fetch;
  now?: () => number;
  sleep?: (milliseconds: number) => Promise<void>;
};

export function validateDiscoveryUrl(
  value: string | URL,
  expectedOrigin: string,
) {
  const raw = typeof value === "string" ? value : value.href;

  if (
    /[\\\u0000-\u001f\u007f]/u.test(raw) ||
    /\/(?:\.{1,2})(?:\/|$|[?#])/u.test(raw)
  ) {
    throw new Error("Non-canonical discovery URL rejected");
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Invalid discovery URL rejected");
  }

  if (
    raw !== url.href ||
    url.protocol !== "https:" ||
    url.origin !== expectedOrigin ||
    url.username !== "" ||
    url.password !== "" ||
    url.hash !== ""
  ) {
    throw new Error("Non-canonical HTTPS discovery URL rejected");
  }

  if (isDeniedProductPath(`${url.pathname}${url.search}${url.hash}`)) {
    throw new Error("Catalog path rejected by mandatory policy");
  }

  return url;
}

export function validateSitemapDiscoveryUrl(
  value: string | URL,
  expectedOrigin: string,
) {
  const raw = typeof value === "string" ? value : value.href;

  if (
    /[\\\u0000-\u001f\u007f]/u.test(raw) ||
    /\/(?:\.{1,2})(?:\/|$|[?#])/u.test(raw) ||
    /%2e/iu.test(raw)
  ) {
    throw new Error("Non-canonical sitemap URL rejected");
  }

  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    throw new Error("Invalid sitemap URL rejected");
  }

  if (
    raw !== url.href ||
    url.protocol !== "https:" ||
    url.origin !== expectedOrigin ||
    url.username !== "" ||
    url.password !== "" ||
    url.hash !== ""
  ) {
    throw new Error("Non-canonical HTTPS sitemap URL rejected");
  }

  if (url.search !== "" && !/^\?[A-Za-z0-9=&._-]+$/u.test(url.search)) {
    throw new Error("Sitemap URL query rejected");
  }

  if (isDeniedProductPath(url.pathname)) {
    throw new Error("Sitemap path rejected by mandatory policy");
  }

  return url;
}

export function createDiscoveryFetcher(
  source: SourceRegistryEntry,
  robots: RobotsPolicy,
  dependencies: FetcherDependencies = {},
): DiscoveryFetcher {
  const fetchImpl = dependencies.fetch ?? fetch;
  const now = dependencies.now ?? Date.now;
  const sleep =
    dependencies.sleep ??
    ((milliseconds: number) =>
      new Promise<void>((resolve) => setTimeout(resolve, milliseconds)));
  const delay = Math.max(2_000, source.crawlDelayMs, robots.crawlDelayMs ?? 0);
  let nextAt = 0;
  let tail: Promise<void> = Promise.resolve();

  async function perform(value: URL, kind: "product" | "sitemap") {
    const url =
      kind === "sitemap"
        ? validateSitemapDiscoveryUrl(value, source.origin)
        : validateDiscoveryUrl(value, source.origin);
    if (!isAllowedByRobots(robots, url)) {
      throw new Error("robots.txt disallows URL");
    }

    const wait = Math.max(0, nextAt - now());
    if (wait > 0) await sleep(wait);

    let response: Response;
    try {
      response = await fetchImpl(url, {
        redirect: "manual",
        headers: { "User-Agent": userAgent },
        signal: AbortSignal.timeout(45_000),
      });
    } finally {
      nextAt = now() + delay;
    }

    if (response.status >= 300 && response.status < 400) {
      throw new Error("Redirect requires explicit review");
    }
    if (!response.ok) throw new Error(`Fetch failed: ${response.status}`);

    return response.text();
  }

  return {
    text(url, options) {
      const kind = options?.kind ?? "product";
      const task = tail.then(() => perform(url, kind));
      tail = task.then(
        () => undefined,
        () => undefined,
      );
      return task;
    },
  };
}
