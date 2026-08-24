import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import sharp from "sharp";
import { afterEach, describe, expect, it } from "vitest";

import { localizeApprovedMedia } from "@/scripts/catalog/localize-approved-media";

describe("approved catalog media localization", () => {
  const workdirs: string[] = [];

  afterEach(() => {
    for (const workdir of workdirs.splice(0)) {
      if (existsSync(workdir)) rmSync(workdir, { recursive: true, force: true });
    }
  });

  it("writes normalized WebP bytes with real dimensions and SHA-256 evidence", async () => {
    const workdir = mkdtempSync(join(tmpdir(), "vaulted-media-test-"));
    workdirs.push(workdir);
    const candidatesPath = join(workdir, "research-candidates.json");
    const registryPath = join(workdir, "source-registry.json");
    const mediaRightsPath = join(workdir, "media-rights.json");
    const publicDirectory = join(workdir, "public");
    mkdirSync(publicDirectory, { recursive: true });
    const staleAssetPath = join(
      publicDirectory,
      "media/products/imported/stale-product.webp",
    );
    mkdirSync(join(publicDirectory, "media/products/imported"), {
      recursive: true,
    });
    writeFileSync(staleAssetPath, "stale");

    writeFileSync(
      candidatesPath,
      JSON.stringify({
        accepted: [
          {
            sourceId: "approved-brand",
            sourceUrl: "https://approved.example/products/card-sleeves",
            brand: "Approved Brand",
            title: "Archival Card Sleeves",
            sku: "ACS-100",
            price: { amount: 1999, currency: "USD" },
            availability: "in-stock",
            description: "Archival sleeves for standard cards.",
            specs: {
              Material: "Polypropylene",
              Dimensions: "66mm x 91mm",
              Capacity: "100 sleeves",
              Compatibility: "Standard trading cards",
            },
            variants: [],
            remoteMedia: [
              {
                url: "https://assets.approved.example/card-sleeves.png",
                width: 32,
                height: 24,
              },
            ],
            fetchedAt: "2026-07-17T00:00:00.000Z",
            category: "card-protection",
            materials: ["Polypropylene"],
            dimensionsText: "66mm x 91mm",
            capacity: "100 sleeves",
            compatibility: ["Standard trading cards"],
            publishable: true,
            rejectionReasons: [],
          },
        ],
        rejected: [],
      }),
    );
    writeFileSync(
      registryPath,
      JSON.stringify([
        {
          id: "approved-brand",
          origin: "https://approved.example",
          kind: "brand",
          trustTier: "primary",
          robotsUrl: "https://approved.example/robots.txt",
          sitemapUrls: ["https://approved.example/sitemap.xml"],
          productPathPatterns: ["^/products/[a-z0-9-]+$"],
          crawlDelayMs: 2000,
          mediaRights: {
            status: "approved",
            evidence: "Manual review approved",
          },
          enabled: true,
        },
      ]),
    );
    writeFileSync(mediaRightsPath, "[]");

    const sourceBytes = await sharp({
      create: {
        width: 32,
        height: 24,
        channels: 4,
        background: { r: 105, g: 76, b: 180, alpha: 1 },
      },
    })
      .png()
      .toBuffer();

    let fetchAttempts = 0;
    const result = await localizeApprovedMedia({
      candidatesPath,
      registryPath,
      mediaRightsPath,
      publicDirectory,
      fetchImpl: async () => {
        fetchAttempts += 1;
        if (fetchAttempts === 1) throw new TypeError("fetch failed");
        return new Response(new Uint8Array(sourceBytes), {
          status: 200,
          headers: { "content-type": "image/png" },
        });
      },
      waitImpl: async () => undefined,
    });

    expect(result.localized).toBe(1);
    expect(fetchAttempts).toBe(2);
    expect(existsSync(staleAssetPath)).toBe(false);
    const rights = JSON.parse(readFileSync(mediaRightsPath, "utf8"));
    expect(rights).toHaveLength(1);
    expect(rights[0]).toMatchObject({
      remoteUrl: "https://assets.approved.example/card-sleeves.png",
      localPath:
        "/media/products/imported/approved-brand-archival-card-sleeves.webp",
      width: 32,
      height: 24,
      rightsStatus: "approved",
      evidence: "Manual review approved",
      reviewer: "manual-review",
    });
    expect(rights[0].sha256).toMatch(/^[a-f0-9]{64}$/u);
    expect(rights[0].sha256).not.toBe("0".repeat(64));

    const assetPath = join(
      publicDirectory,
      "media/products/imported/approved-brand-archival-card-sleeves.webp",
    );
    const asset = readFileSync(assetPath);
    expect(createHash("sha256").update(asset).digest("hex")).toBe(
      rights[0].sha256,
    );
    expect((await sharp(asset).metadata()).format).toBe("webp");
  });
});
