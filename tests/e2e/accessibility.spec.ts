import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

for (const route of [
  "/",
  "/collections/all/",
  "/search/?q=comic",
  "/cart/",
  "/login/",
  "/policies/privacy/",
  "/privacy-choices/",
]) {
  test(`has no serious accessibility violations: ${route}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.goto(route);
    const results = await new AxeBuilder({ page }).analyze();
    expect(
      results.violations.filter((violation) =>
        ["serious", "critical"].includes(violation.impact ?? ""),
      ),
    ).toEqual([]);
  });
}

test("honors Global Privacy Control", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "globalPrivacyControl", {
      value: true,
      configurable: true,
    }),
  );
  await page.goto("/privacy-choices/");
  await expect(page.getByText(/global privacy control detected/i)).toBeVisible();
  await expect(page.getByLabel("Sale or targeted advertising")).toBeDisabled();
  await expect(page.getByLabel("Marketing")).toBeDisabled();
});
