import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const roots = [
  "app",
  "src/components",
  "src/legal",
  "src/auth",
];

const prohibitedCustomerPhrases = [
  "frontend demo",
  "demo storefront",
  "this demo",
  "demo account",
  "demo session",
  "before production launch",
  "before launch",
  "planned payment methods",
  "not active in this demo",
  "checkout unavailable in demo",
];

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(?:ts|tsx)$/u.test(path) ? [path] : [];
  });
}

describe("customer-facing copy", () => {
  it("contains no internal prototype or launch-status language", () => {
    const files = roots.flatMap(sourceFiles);
    const findings = files.flatMap((file) => {
      const source = readFileSync(file, "utf8").toLowerCase();
      return prohibitedCustomerPhrases
        .filter((phrase) => source.includes(phrase))
        .map((phrase) => `${file}: ${phrase}`);
    });

    expect(findings).toEqual([]);
  });
});
