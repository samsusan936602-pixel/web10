# Foundation Task 6 Review Package (Re-review)

Base: b977debc06877dfff7e3891de554162d6affedac
Head: 0b8e85c3acd3ccc125ec668b72bfb3a2e82688ab

## Commits
`	ext
0b8e85c chore: ignore playwright artifacts
0b6a9e6 test: add foundation browser verification
`

## Diff stat
`	ext
 .gitignore                   |  5 +++++
 playwright.config.ts         | 24 ++++++++++++++++++++++++
 tests/e2e/foundation.spec.ts | 33 +++++++++++++++++++++++++++++++++
 vitest.config.ts             |  9 +++++++--
 4 files changed, 69 insertions(+), 2 deletions(-)
`

## Diff
`diff
diff --git a/.gitignore b/.gitignore
index 26c6892..190458f 100644
--- a/.gitignore
+++ b/.gitignore
@@ -1,8 +1,13 @@
 .worktrees/
 .superpowers/
 
 .next/
 node_modules/
 out/
 next-env.d.ts
 tsconfig.tsbuildinfo
+
+/test-results/
+/playwright-report/
+/blob-report/
+/playwright/.cache/
diff --git a/playwright.config.ts b/playwright.config.ts
new file mode 100644
index 0000000..1d00fc7
--- /dev/null
+++ b/playwright.config.ts
@@ -0,0 +1,24 @@
+import { defineConfig, devices } from "@playwright/test";
+
+export default defineConfig({
+  testDir: "./tests/e2e",
+  use: {
+    baseURL: "http://localhost:3000",
+    trace: "retain-on-failure",
+  },
+  webServer: {
+    command: "npm run dev",
+    port: 3000,
+    reuseExistingServer: !process.env.CI,
+  },
+  projects: [
+    {
+      name: "chromium-desktop",
+      use: { ...devices["Desktop Chrome"] },
+    },
+    {
+      name: "chromium-mobile",
+      use: { ...devices["Pixel 7"] },
+    },
+  ],
+});
diff --git a/tests/e2e/foundation.spec.ts b/tests/e2e/foundation.spec.ts
new file mode 100644
index 0000000..edba9ad
--- /dev/null
+++ b/tests/e2e/foundation.spec.ts
@@ -0,0 +1,33 @@
+import { expect, test } from "@playwright/test";
+
+test("renders the static brand shell without browser errors or horizontal overflow", async ({
+  page,
+}) => {
+  const browserErrors: string[] = [];
+
+  page.on("console", (message) => {
+    if (message.type() === "error") {
+      browserErrors.push(`console: ${message.text()}`);
+    }
+  });
+  page.on("pageerror", (error) => {
+    browserErrors.push(`page: ${error.message}`);
+  });
+
+  await page.goto("/");
+
+  await expect(page.getByRole("banner")).toBeVisible();
+  await expect(
+    page.getByRole("heading", { name: /protect what matters/i }),
+  ).toBeVisible();
+  await expect(page.getByRole("contentinfo")).toBeVisible();
+
+  const hasHorizontalOverflow = await page.evaluate(
+    () =>
+      document.documentElement.scrollWidth >
+      document.documentElement.clientWidth,
+  );
+
+  expect(hasHorizontalOverflow).toBe(false);
+  expect(browserErrors).toEqual([]);
+});
diff --git a/vitest.config.ts b/vitest.config.ts
index 5040b19..87ec14d 100644
--- a/vitest.config.ts
+++ b/vitest.config.ts
@@ -1,7 +1,12 @@
-import { defineConfig } from "vitest/config";
+import { configDefaults, defineConfig } from "vitest/config";
 import path from "node:path";
 
 export default defineConfig({
-  test: { environment: "jsdom", globals: true, setupFiles: ["./tests/setup.ts"] },
+  test: {
+    environment: "jsdom",
+    exclude: [...configDefaults.exclude, "tests/e2e/**"],
+    globals: true,
+    setupFiles: ["./tests/setup.ts"],
+  },
   resolve: { alias: { "@": path.resolve(__dirname, ".") } },
 });
`
