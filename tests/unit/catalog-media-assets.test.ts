import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { catalog } from "@/src/data/catalog";

interface MediaRight {
  localPath: string;
  sha256: string;
  rightsStatus: string;
}

const rights = JSON.parse(
  readFileSync(join(process.cwd(), "data/catalog/media-rights.json"), "utf8"),
) as MediaRight[];

it("ships every approved catalog image as a verified local WebP asset", () => {
  expect(rights).toHaveLength(catalog.length);

  for (const product of catalog) {
    const media = product.media[0];
    const right = rights.find((entry) => entry.localPath === media.src);
    const assetPath = join(process.cwd(), "public", media.src);

    expect(right?.rightsStatus).toBe("approved");
    expect(existsSync(assetPath), `${media.src} should exist`).toBe(true);

    const asset = readFileSync(assetPath);
    expect(asset.subarray(0, 4).toString("ascii")).toBe("RIFF");
    expect(asset.subarray(8, 12).toString("ascii")).toBe("WEBP");
    expect(right?.sha256).not.toBe("0".repeat(64));
    expect(createHash("sha256").update(asset).digest("hex")).toBe(right?.sha256);
  }
});
