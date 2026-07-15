import type { SourceRegistryEntry } from "@/src/catalog/research-schema";

import {
  isAllowedByRobots,
  parseRobots,
} from "@/scripts/catalog/discovery/robots";
import {
  createDiscoveryFetcher,
  validateDiscoveryUrl,
  validateSitemapDiscoveryUrl,
} from "@/scripts/catalog/discovery/fetcher";
import { discoverProductUrls } from "@/scripts/catalog/discovery/sitemap";

const origin = "https://catalog.example";

function makeSource(
  overrides: Partial<SourceRegistryEntry> = {},
): SourceRegistryEntry {
  return {
    id: "catalog-example",
    origin,
    kind: "manufacturer",
    trustTier: "primary",
    robotsUrl: `${origin}/robots.txt`,
    sitemapUrls: [`${origin}/sitemap.xml`],
    productPathPatterns: ["^/products/(?:card-sleeves|toploader-[a-z0-9-]+)$"],
    crawlDelayMs: 2_000,
    mediaRights: { status: "pending" },
    enabled: true,
    ...overrides,
  };
}

const allowAllRobots = parseRobots(
  "User-agent: *\nDisallow:",
  "VAULTED-CatalogResearch/1.0",
);

function response(body: string, status = 200, headers?: HeadersInit) {
  return new Response(body, { status, headers });
}

describe("robots policy", () => {
  it("uses the most specific user-agent group and preserves sitemap and delay", () => {
    const policy = parseRobots(
      [
        "User-agent: *",
        "Disallow: /",
        "Crawl-delay: 2",
        "",
        "User-agent: VAULTED-CatalogResearch",
        "Disallow: /private",
        "Allow: /private/public",
        "Crawl-delay: 5.5",
        "Sitemap: https://catalog.example/secondary.xml",
      ].join("\n"),
      "VAULTED-CatalogResearch/1.0",
    );

    expect(policy.crawlDelayMs).toBe(5_500);
    expect(policy.sitemapUrls).toEqual([
      "https://catalog.example/secondary.xml",
    ]);
    expect(
      isAllowedByRobots(policy, new URL(`${origin}/products/card-sleeves`)),
    ).toBe(true);
    expect(isAllowedByRobots(policy, new URL(`${origin}/private/item`))).toBe(
      false,
    );
  });

  it("uses longest-path precedence and lets Allow win an equal-length tie", () => {
    const policy = parseRobots(
      [
        "User-agent: *",
        "Disallow: /products",
        "Allow: /products/public",
        "Disallow: /same",
        "Allow: /same",
      ].join("\n"),
      "VAULTED-CatalogResearch/1.0",
    );

    expect(
      isAllowedByRobots(policy, new URL(`${origin}/products/private`)),
    ).toBe(false);
    expect(
      isAllowedByRobots(policy, new URL(`${origin}/products/public/item`)),
    ).toBe(true);
    expect(isAllowedByRobots(policy, new URL(`${origin}/same`))).toBe(true);
  });

  it("counts a wildcard as a rule-path octet for longest-match precedence", () => {
    const policy = parseRobots(
      ["User-agent: *", "Allow: /page", "Disallow: /*.htm"].join("\n"),
      "VAULTED-CatalogResearch/1.0",
    );

    expect(isAllowedByRobots(policy, new URL(`${origin}/page.htm`))).toBe(
      false,
    );
  });

  it.each([
    ["Allow: /page", "Disallow: /page$", "/page"],
    ["Allow: /page$", "Disallow: /page", "/page"],
    ["Allow: /*.htm$", "Disallow: /*.htm", "/page.htm"],
  ])(
    "does not count a terminal anchor and lets Allow win a true octet tie",
    (allow, disallow, path) => {
      const policy = parseRobots(
        ["User-agent: *", allow, disallow].join("\n"),
        "VAULTED-CatalogResearch/1.0",
      );

      expect(isAllowedByRobots(policy, new URL(path, origin))).toBe(true);
    },
  );

  it("treats an empty Disallow as allow and includes queries only for query rules", () => {
    const policy = parseRobots(
      [
        "User-agent: *",
        "Disallow:",
        "Disallow: /products/card-sleeves?variant=",
      ].join("\n"),
      "VAULTED-CatalogResearch/1.0",
    );

    expect(
      isAllowedByRobots(policy, new URL(`${origin}/products/card-sleeves`)),
    ).toBe(true);
    expect(
      isAllowedByRobots(
        policy,
        new URL(`${origin}/products/card-sleeves?variant=red`),
      ),
    ).toBe(false);
  });
});

describe("allowlisted discovery fetcher", () => {
  it.each([
    "/cart",
    "/cart/add",
    "/en/cart/add",
    "/checkout/payment",
    "/account/orders",
    "/customer/login",
    "/search/results",
    "/products/card-sleeves/reviews",
    "/products/card-sleeves/customer-photos",
    "/recommendations/products",
    "/api/products",
    "/admin/products",
    "/cdn/shop/files/image.webp",
  ])("rejects mandatory denied path %s before fetch", async (path) => {
    const fetchImpl = vi.fn();
    const fetcher = createDiscoveryFetcher(makeSource(), allowAllRobots, {
      fetch: fetchImpl as unknown as typeof fetch,
    });

    await expect(fetcher.text(new URL(path, origin))).rejects.toThrow(
      /catalog path rejected/i,
    );
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("fetches an ordinary reviewed product path", async () => {
    const fetchImpl = vi.fn(async () => response("ok"));
    const fetcher = createDiscoveryFetcher(makeSource(), allowAllRobots, {
      fetch: fetchImpl as unknown as typeof fetch,
    });

    await expect(
      fetcher.text(new URL(`${origin}/products/card-sleeves`)),
    ).resolves.toBe("ok");
    expect(fetchImpl).toHaveBeenCalledWith(
      new URL(`${origin}/products/card-sleeves`),
      expect.objectContaining({ redirect: "manual" }),
    );
  });

  it.each([
    "http://catalog.example/products/card-sleeves",
    "https://other.example/products/card-sleeves",
    "https://user:secret@catalog.example/products/card-sleeves",
    "https://catalog.example/products/card-sleeves#details",
    "https://catalog.example/products/%2e%2e/admin",
    "https://catalog.example/products/%2fadmin",
    "https://catalog.example/products/%5cholder",
    "https://catalog.example/products/%00holder",
  ])("rejects non-canonical target %s", async (target) => {
    const fetchImpl = vi.fn();
    const fetcher = createDiscoveryFetcher(makeSource(), allowAllRobots, {
      fetch: fetchImpl as unknown as typeof fetch,
    });

    await expect(fetcher.text(new URL(target))).rejects.toThrow();
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it.each([
    "https://catalog.example/products/../products/card-sleeves",
    "https://catalog.example/products/./card-sleeves",
    "https://CATALOG.example/products/card-sleeves",
    "https://catalog.example:443/products/card-sleeves",
    "https://catalog.example/products\\card-sleeves",
  ])("rejects a non-canonical raw URL %s", (target) => {
    expect(() => validateDiscoveryUrl(target, origin)).toThrow(/canonical/i);
  });

  it("rejects redirects without following them", async () => {
    const fetchImpl = vi.fn(async () =>
      response("", 302, { location: "https://other.example/product" }),
    );
    const fetcher = createDiscoveryFetcher(makeSource(), allowAllRobots, {
      fetch: fetchImpl as unknown as typeof fetch,
    });

    await expect(
      fetcher.text(new URL(`${origin}/products/card-sleeves`)),
    ).rejects.toThrow(/redirect/i);
  });

  it("uses the larger published delay and advances it after failures and redirects", async () => {
    let now = 0;
    const sleeps: number[] = [];
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(response("failure", 500))
      .mockResolvedValueOnce(
        response("", 302, { location: `${origin}/elsewhere` }),
      )
      .mockResolvedValueOnce(response("ok"));
    const robots = parseRobots(
      "User-agent: *\nCrawl-delay: 4.5",
      "VAULTED-CatalogResearch/1.0",
    );
    const fetcher = createDiscoveryFetcher(makeSource(), robots, {
      fetch: fetchImpl as unknown as typeof fetch,
      now: () => now,
      sleep: async (milliseconds) => {
        sleeps.push(milliseconds);
        now += milliseconds;
      },
    });

    await expect(
      fetcher.text(new URL(`${origin}/products/card-sleeves`)),
    ).rejects.toThrow("Fetch failed: 500");
    await expect(
      fetcher.text(new URL(`${origin}/products/toploader-standard`)),
    ).rejects.toThrow(/redirect/i);
    await expect(
      fetcher.text(new URL(`${origin}/products/card-sleeves`)),
    ).resolves.toBe("ok");

    expect(sleeps).toEqual([4_500, 4_500]);
  });

  it("serializes concurrent requests to one in-flight request", async () => {
    let now = 0;
    let active = 0;
    let maximumActive = 0;
    let releaseFirst!: () => void;
    const firstResponse = new Promise<Response>((resolve) => {
      releaseFirst = () => resolve(response("first"));
    });
    const fetchImpl = vi.fn(async () => {
      active += 1;
      maximumActive = Math.max(maximumActive, active);
      const current = fetchImpl.mock.calls.length;
      const result = current === 1 ? await firstResponse : response("second");
      active -= 1;
      return result;
    });
    const fetcher = createDiscoveryFetcher(makeSource(), allowAllRobots, {
      fetch: fetchImpl as unknown as typeof fetch,
      now: () => now,
      sleep: async (milliseconds) => {
        now += milliseconds;
      },
    });

    const first = fetcher.text(new URL(`${origin}/products/card-sleeves`));
    const second = fetcher.text(
      new URL(`${origin}/products/toploader-standard`),
    );
    await vi.waitFor(() => expect(fetchImpl).toHaveBeenCalledTimes(1));
    releaseFirst();

    await expect(Promise.all([first, second])).resolves.toEqual([
      "first",
      "second",
    ]);
    expect(maximumActive).toBe(1);
  });
});

describe("sitemap product discovery", () => {
  function fixtureFetcher(fixtures: Record<string, string>) {
    const requested: string[] = [];
    return {
      requested,
      fetcher: {
        async text(url: URL) {
          requested.push(url.href);
          const body = fixtures[url.href];
          if (body === undefined)
            throw new Error(`Unexpected fixture: ${url.href}`);
          return body;
        },
      },
    };
  }

  function sitemapIndex(...locations: string[]) {
    return `<sitemapindex>${locations
      .map((location) => `<sitemap><loc>${location}</loc></sitemap>`)
      .join("")}</sitemapindex>`;
  }

  function urlSet(...locations: string[]) {
    return `<urlset>${locations
      .map((location) => `<url><loc>${location}</loc></url>`)
      .join("")}</urlset>`;
  }

  function prefixedSitemapIndex(...locations: string[]) {
    return `<sm:sitemapindex xmlns:sm="http://www.sitemaps.org/schemas/sitemap/0.9">${locations
      .map(
        (location) => `<sm:sitemap><sm:loc>${location}</sm:loc></sm:sitemap>`,
      )
      .join("")}</sm:sitemapindex>`;
  }

  function prefixedUrlSet(...locations: string[]) {
    return `<sm:urlset xmlns:sm="http://www.sitemaps.org/schemas/sitemap/0.9">${locations
      .map((location) => `<sm:url><sm:loc>${location}</sm:loc></sm:url>`)
      .join("")}</sm:urlset>`;
  }

  function defaultNamespaceUrlSet(...locations: string[]) {
    return `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locations
      .map((location) => `<url><loc>${location}</loc></url>`)
      .join("")}</urlset>`;
  }

  function defaultNamespaceSitemapIndex(...locations: string[]) {
    return `<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${locations
      .map((location) => `<sitemap><loc>${location}</loc></sitemap>`)
      .join("")}</sitemapindex>`;
  }

  it("recurses Shopify-style sitemap children with bounded query strings", async () => {
    const root = `${origin}/sitemap.xml`;
    const child = `${origin}/sitemap_products_1.xml?from=1&to=99`;
    const { fetcher, requested } = fixtureFetcher({
      [root]: sitemapIndex(child),
      [child]: urlSet(`${origin}/products/card-sleeves`),
    });

    await expect(
      discoverProductUrls(makeSource(), allowAllRobots, fetcher),
    ).resolves.toEqual([`${origin}/products/card-sleeves`]);
    expect(requested).toContain(child);
  });

  it("still excludes product URLs with query strings", async () => {
    const root = `${origin}/sitemap.xml`;
    const { fetcher } = fixtureFetcher({
      [root]: urlSet(`${origin}/products/card-sleeves?variant=1`),
    });

    await expect(
      discoverProductUrls(makeSource(), allowAllRobots, fetcher),
    ).resolves.toEqual([]);
  });

  it("reads namespace-prefixed URL sets", async () => {
    const root = `${origin}/sitemap.xml`;
    const { fetcher } = fixtureFetcher({
      [root]: prefixedUrlSet(
        `${origin}/products/toploader-zeta`,
        `${origin}/products/card-sleeves`,
      ),
    });

    await expect(
      discoverProductUrls(makeSource(), allowAllRobots, fetcher),
    ).resolves.toEqual([
      `${origin}/products/card-sleeves`,
      `${origin}/products/toploader-zeta`,
    ]);
  });

  it("recurses namespace-prefixed sitemap indexes", async () => {
    const root = `${origin}/sitemap.xml`;
    const child = `${origin}/prefixed-products.xml`;
    const { fetcher, requested } = fixtureFetcher({
      [root]: prefixedSitemapIndex(child),
      [child]: prefixedUrlSet(`${origin}/products/card-sleeves`),
    });

    await expect(
      discoverProductUrls(makeSource(), allowAllRobots, fetcher),
    ).resolves.toEqual([`${origin}/products/card-sleeves`]);
    expect(requested).toEqual([root, child]);
  });

  it("keeps default-namespace URL sets working", async () => {
    const root = `${origin}/sitemap.xml`;
    const { fetcher } = fixtureFetcher({
      [root]: defaultNamespaceUrlSet(`${origin}/products/card-sleeves`),
    });

    await expect(
      discoverProductUrls(makeSource(), allowAllRobots, fetcher),
    ).resolves.toEqual([`${origin}/products/card-sleeves`]);
  });

  it("keeps default-namespace sitemap indexes working", async () => {
    const root = `${origin}/sitemap.xml`;
    const child = `${origin}/default-products.xml`;
    const { fetcher, requested } = fixtureFetcher({
      [root]: defaultNamespaceSitemapIndex(child),
      [child]: defaultNamespaceUrlSet(`${origin}/products/card-sleeves`),
    });

    await expect(
      discoverProductUrls(makeSource(), allowAllRobots, fetcher),
    ).resolves.toEqual([`${origin}/products/card-sleeves`]);
    expect(requested).toEqual([root, child]);
  });

  it("recurses same-origin indexes, detects cycles, and returns sorted unique products", async () => {
    const root = `${origin}/sitemap.xml`;
    const a = `${origin}/a.xml`;
    const b = `${origin}/b.xml`;
    const crossOrigin = "https://other.example/ignored.xml";
    const { fetcher, requested } = fixtureFetcher({
      [root]: sitemapIndex(b, crossOrigin, a),
      [a]: sitemapIndex(root, `${origin}/products.xml`),
      [b]: urlSet(
        `${origin}/products/toploader-zeta`,
        `${origin}/products/card-sleeves`,
      ),
      [`${origin}/products.xml`]: urlSet(
        `${origin}/products/card-sleeves`,
        `${origin}/products/toploader-alpha`,
      ),
    });

    await expect(
      discoverProductUrls(makeSource(), allowAllRobots, fetcher),
    ).resolves.toEqual([
      `${origin}/products/card-sleeves`,
      `${origin}/products/toploader-alpha`,
      `${origin}/products/toploader-zeta`,
    ]);
    expect(requested).not.toContain(crossOrigin);
    expect(requested.filter((url) => url === root)).toHaveLength(1);
  });

  it("stops recursion after depth three", async () => {
    const fixtures: Record<string, string> = {};
    for (let depth = 0; depth <= 4; depth += 1) {
      fixtures[`${origin}/depth-${depth}.xml`] =
        depth === 4
          ? urlSet(`${origin}/products/card-sleeves`)
          : sitemapIndex(`${origin}/depth-${depth + 1}.xml`);
    }
    const { fetcher, requested } = fixtureFetcher(fixtures);

    const result = await discoverProductUrls(
      makeSource({ sitemapUrls: [`${origin}/depth-0.xml`] }),
      allowAllRobots,
      fetcher,
    );

    expect(result).toEqual([]);
    expect(requested).toEqual([
      `${origin}/depth-0.xml`,
      `${origin}/depth-1.xml`,
      `${origin}/depth-2.xml`,
      `${origin}/depth-3.xml`,
    ]);
  });

  it("caps total sitemap and product work deterministically", async () => {
    const root = `${origin}/sitemap.xml`;
    const { fetcher, requested } = fixtureFetcher({
      [root]: sitemapIndex(
        `${origin}/a.xml`,
        `${origin}/b.xml`,
        `${origin}/c.xml`,
      ),
      [`${origin}/a.xml`]: urlSet(`${origin}/products/card-sleeves`),
      [`${origin}/b.xml`]: urlSet(`${origin}/products/toploader-beta`),
      [`${origin}/c.xml`]: urlSet(`${origin}/products/toploader-charlie`),
    });

    const result = await discoverProductUrls(
      makeSource(),
      allowAllRobots,
      fetcher,
      { maxUrls: 4 },
    );

    expect(requested).toEqual([
      root,
      `${origin}/a.xml`,
      `${origin}/b.xml`,
      `${origin}/c.xml`,
    ]);
    expect(result).toEqual([]);
  });

  it("applies canonical, deny, robots, then source-pattern gates", async () => {
    const root = `${origin}/sitemap.xml`;
    const robots = parseRobots(
      "User-agent: *\nDisallow: /products/toploader-private",
      "VAULTED-CatalogResearch/1.0",
    );
    const { fetcher } = fixtureFetcher({
      [root]: urlSet(
        `${origin}/products/card-sleeves`,
        `${origin}/cart/add`,
        `${origin}/products/toploader-private`,
        `${origin}/products/unrelated-widget`,
        "https://other.example/products/card-sleeves",
      ),
    });
    await expect(
      discoverProductUrls(makeSource(), robots, fetcher),
    ).resolves.toEqual([`${origin}/products/card-sleeves`]);
  });

  it("does not let a broad source regex override the central deny policy", async () => {
    const root = `${origin}/sitemap.xml`;
    const { fetcher } = fixtureFetcher({
      [root]: urlSet(`${origin}/cart/add`, `${origin}/en/admin/products`),
    });

    await expect(
      discoverProductUrls(
        makeSource({ productPathPatterns: ["^/.*$"] }),
        allowAllRobots,
        fetcher,
      ),
    ).resolves.toEqual([]);
  });
});

describe("validateSitemapDiscoveryUrl", () => {
  it("accepts same-origin sitemap URLs with bounded query strings", () => {
    expect(
      validateSitemapDiscoveryUrl(
        `${origin}/sitemap_products_1.xml?from=123&to=456`,
        origin,
      ).href,
    ).toBe(`${origin}/sitemap_products_1.xml?from=123&to=456`);
  });

  it.each([
    ["https://other.example/sitemap.xml?from=1", "cross origin"],
    [`https://user:pass@catalog.example/sitemap.xml?from=1`, "credentials"],
    [`${origin}/sitemap.xml?from=1#frag`, "fragment"],
    [`${origin}/sitemap.xml?from=%2e%2e`, "encoded traversal"],
    [`${origin}/sitemap.xml?redirect=https://evil.example/`, "exotic query"],
    [`${origin}/checkout/sitemap.xml?from=1`, "denied path"],
    ["http://catalog.example/sitemap.xml?from=1", "plain http"],
  ])("rejects %s (%s)", (url) => {
    expect(() => validateSitemapDiscoveryUrl(url, origin)).toThrow();
  });

  it("keeps the strict product validator rejecting query strings", () => {
    expect(() =>
      validateDiscoveryUrl(`${origin}/products/card-sleeves?variant=1`, origin),
    ).toThrow();
  });

  it("lets the live fetcher fetch sitemap URLs only in sitemap mode", async () => {
    const url = new URL(`${origin}/sitemap_products_1.xml?from=1&to=9`);
    const calls: string[] = [];
    const fetcher = createDiscoveryFetcher(makeSource(), allowAllRobots, {
      fetch: async (input) => {
        calls.push(String(input));
        return response("<urlset></urlset>");
      },
      now: () => 0,
      sleep: async () => undefined,
    });

    await expect(fetcher.text(url)).rejects.toThrow();
    await expect(fetcher.text(url, { kind: "sitemap" })).resolves.toBe(
      "<urlset></urlset>",
    );
    expect(calls).toEqual([url.href]);
  });
});
