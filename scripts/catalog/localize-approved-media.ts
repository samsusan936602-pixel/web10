import { createHash } from "node:crypto";
import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  renameSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

import sharp from "sharp";

import {
  researchProductSchema,
  sourceRegistrySchema,
  type ResearchProduct,
} from "@/src/catalog/research-schema";

type MediaRightsEntry = {
  remoteUrl: string;
  localPath: string;
  sha256: string;
  width: number;
  height: number;
  altText: string;
  rightsStatus: "approved";
  evidence: string;
  reviewer: string;
};

export type LocalizeApprovedMediaOptions = {
  candidatesPath: string;
  registryPath: string;
  mediaRightsPath: string;
  publicDirectory: string;
  fetchImpl?: typeof fetch;
  waitImpl?: (milliseconds: number) => Promise<void>;
};

export type LocalizeApprovedMediaResult = {
  localized: number;
  reused: number;
};

const maximumSourceBytes = 20 * 1024 * 1024;
const userAgent = "VAULTED-CatalogMedia/1.0";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/gu, "-")
    .replace(/^-+|-+$/gu, "");
}

function atomicWrite(path: string, bytes: string | Buffer): void {
  mkdirSync(dirname(path), { recursive: true });
  const temporaryPath = `${path}.tmp-${process.pid}-${Date.now()}`;
  writeFileSync(temporaryPath, bytes);
  try {
    renameSync(temporaryPath, path);
  } finally {
    if (existsSync(temporaryPath)) rmSync(temporaryPath, { force: true });
  }
}

function localAssetPath(publicDirectory: string, localPath: string): string {
  if (!localPath.startsWith("/media/products/imported/")) {
    throw new Error(`Invalid imported media path: ${localPath}`);
  }
  return join(publicDirectory, ...localPath.split("/").filter(Boolean));
}

function verifiedExistingEntry(
  entry: MediaRightsEntry | undefined,
  publicDirectory: string,
): MediaRightsEntry | null {
  if (!entry || entry.rightsStatus !== "approved") return null;
  const assetPath = localAssetPath(publicDirectory, entry.localPath);
  if (!existsSync(assetPath)) return null;
  const bytes = readFileSync(assetPath);
  const sha256 = createHash("sha256").update(bytes).digest("hex");
  return sha256 === entry.sha256 ? entry : null;
}

function filenameFor(
  product: ResearchProduct,
  reservedPaths: Map<string, string>,
): string {
  const identity = `${product.sourceId}-${product.sku}`;
  const base = slugify(`${product.brand}-${product.title}`);
  let filename = `${base}.webp`;
  if (reservedPaths.has(filename) && reservedPaths.get(filename) !== identity) {
    filename = `${base}-${slugify(product.sku)}.webp`;
  }
  reservedPaths.set(filename, identity);
  return filename;
}

async function downloadAndNormalize(
  remoteUrl: string,
  fetchImpl: typeof fetch,
  waitImpl: (milliseconds: number) => Promise<void>,
  retryDelayMs: number,
): Promise<{ bytes: Buffer; width: number; height: number }> {
  const parsed = new URL(remoteUrl);
  if (parsed.protocol !== "https:") {
    throw new Error(`Remote media URL must use HTTPS: ${remoteUrl}`);
  }
  const fetchOnce = () =>
    fetchImpl(parsed, {
      redirect: "follow",
      headers: { "User-Agent": userAgent, Accept: "image/*" },
      signal: AbortSignal.timeout(60_000),
    });
  let response: Response;
  try {
    response = await fetchOnce();
  } catch {
    await waitImpl(retryDelayMs);
    try {
      response = await fetchOnce();
    } catch (error) {
      throw new Error(`Media fetch failed: ${remoteUrl}`, { cause: error });
    }
  }
  if (!response.ok) {
    throw new Error(`Media fetch failed ${response.status}: ${remoteUrl}`);
  }
  const finalUrl = response.url || remoteUrl;
  if (new URL(finalUrl).protocol !== "https:") {
    throw new Error(`Media redirect left HTTPS: ${remoteUrl}`);
  }
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().startsWith("image/")) {
    throw new Error(`Remote media is not an image: ${remoteUrl}`);
  }
  const contentLength = Number(response.headers.get("content-length") ?? 0);
  if (contentLength > maximumSourceBytes) {
    throw new Error(`Remote media is too large: ${remoteUrl}`);
  }
  const sourceBytes = Buffer.from(await response.arrayBuffer());
  if (sourceBytes.length === 0 || sourceBytes.length > maximumSourceBytes) {
    throw new Error(`Remote media has invalid size: ${remoteUrl}`);
  }
  const normalized = await sharp(sourceBytes)
    .rotate()
    .resize(1600, 1600, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer({ resolveWithObject: true });
  if (!normalized.info.width || !normalized.info.height) {
    throw new Error(`Unable to determine media dimensions: ${remoteUrl}`);
  }
  return {
    bytes: normalized.data,
    width: normalized.info.width,
    height: normalized.info.height,
  };
}

export async function localizeApprovedMedia(
  options: LocalizeApprovedMediaOptions,
): Promise<LocalizeApprovedMediaResult> {
  const fetchImpl = options.fetchImpl ?? fetch;
  const waitImpl =
    options.waitImpl ??
    ((milliseconds: number) =>
      new Promise<void>((resolveWait) => setTimeout(resolveWait, milliseconds)));
  const candidateDocument = JSON.parse(
    readFileSync(options.candidatesPath, "utf8"),
  ) as { accepted?: unknown[] };
  const accepted = (candidateDocument.accepted ?? []).map((candidate) =>
    researchProductSchema.parse(candidate),
  );
  const registry = sourceRegistrySchema.parse(
    JSON.parse(readFileSync(options.registryPath, "utf8")),
  );
  const existing = JSON.parse(
    readFileSync(options.mediaRightsPath, "utf8"),
  ) as MediaRightsEntry[];
  const existingByRemote = new Map(
    existing.map((entry) => [entry.remoteUrl, entry]),
  );
  const reservedPaths = new Map<string, string>();
  const output: MediaRightsEntry[] = [];
  let localized = 0;
  let reused = 0;
  let previousSourceId: string | null = null;

  for (const product of accepted) {
    if (!product.publishable) continue;
    const source = registry.find((entry) => entry.id === product.sourceId);
    if (!source || !source.enabled || source.mediaRights.status !== "approved") {
      throw new Error(`Source media rights are not approved: ${product.sourceId}`);
    }
    const media = product.remoteMedia[0];
    if (!media) throw new Error(`No remote media for ${product.sourceId}-${product.sku}`);
    const verified = verifiedExistingEntry(
      existingByRemote.get(media.url),
      options.publicDirectory,
    );
    if (verified) {
      output.push(verified);
      reservedPaths.set(
        verified.localPath.split("/").at(-1) ?? verified.localPath,
        `${product.sourceId}-${product.sku}`,
      );
      reused += 1;
      previousSourceId = product.sourceId;
      continue;
    }
    if (previousSourceId === product.sourceId) {
      await waitImpl(source.crawlDelayMs);
    }
    const normalized = await downloadAndNormalize(
      media.url,
      fetchImpl,
      waitImpl,
      source.crawlDelayMs,
    );
    const filename = filenameFor(product, reservedPaths);
    const localPath = `/media/products/imported/${filename}`;
    atomicWrite(
      localAssetPath(options.publicDirectory, localPath),
      normalized.bytes,
    );
    output.push({
      remoteUrl: media.url,
      localPath,
      sha256: createHash("sha256").update(normalized.bytes).digest("hex"),
      width: normalized.width,
      height: normalized.height,
      altText: `${product.brand} ${product.title}`,
      rightsStatus: "approved",
      evidence: source.mediaRights.evidence,
      reviewer: "manual-review",
    });
    localized += 1;
    previousSourceId = product.sourceId;
  }

  output.sort((left, right) => left.remoteUrl.localeCompare(right.remoteUrl));
  atomicWrite(options.mediaRightsPath, `${JSON.stringify(output, null, 2)}\n`);
  const importedDirectory = join(
    options.publicDirectory,
    "media",
    "products",
    "imported",
  );
  const referencedFilenames = new Set(
    output.map((entry) => entry.localPath.split("/").at(-1)),
  );
  for (const entry of readdirSync(importedDirectory, { withFileTypes: true })) {
    if (
      entry.isFile() &&
      entry.name.endsWith(".webp") &&
      !referencedFilenames.has(entry.name)
    ) {
      rmSync(join(importedDirectory, entry.name), { force: true });
    }
  }
  return { localized, reused };
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) {
  localizeApprovedMedia({
    candidatesPath: resolve("data", "catalog", "research-candidates.json"),
    registryPath: resolve("data", "catalog", "source-registry.json"),
    mediaRightsPath: resolve("data", "catalog", "media-rights.json"),
    publicDirectory: resolve("public"),
  })
    .then((result) => {
      console.log(
        `Localized ${result.localized} media assets; reused ${result.reused} verified assets`,
      );
    })
    .catch((error: unknown) => {
      console.error(error instanceof Error ? error.message : error);
      process.exitCode = 1;
    });
}
