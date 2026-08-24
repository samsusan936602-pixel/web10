import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

describe("static storefront artifacts", () => {
  it("defines a static route verifier", () => {
    const packageJson = JSON.parse(readFileSync("package.json", "utf8")) as {
      scripts: Record<string, string>;
    };
    expect(packageJson.scripts["verify:static"]).toBe(
      "tsx scripts/verify-static-export.ts",
    );
  });

  it("exports required commerce, help and policy routes", () => {
    for (const path of [
      "out/index.html",
      "out/search/index.html",
      "out/cart/index.html",
      "out/login/index.html",
      "out/register/index.html",
      "out/account/index.html",
      "out/contact/index.html",
      "out/faq/index.html",
      "out/protection-guide/index.html",
      "out/policies/index.html",
      "out/policies/returns/index.html",
      "out/privacy-choices/index.html",
    ]) {
      expect(existsSync(path), path).toBe(true);
    }
  });
});
