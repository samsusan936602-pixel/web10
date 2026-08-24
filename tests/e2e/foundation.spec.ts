import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

test.setTimeout(60_000);

async function expectHealthyPage(page: Page) {
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);

  const images = page.locator('img[alt]:not([alt=""])');
  expect(await images.count()).toBeGreaterThan(0);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect
      .poll(() =>
        image.evaluate((element) => {
          const productImage = element as HTMLImageElement;
          return productImage.complete && productImage.naturalWidth > 0;
        }),
      )
      .toBe(true);
  }

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(
    accessibility.violations.filter(
      (violation) => violation.impact === "critical" || violation.impact === "serious",
    ),
  ).toEqual([]);
}

async function dismissPrivacy(page: Page) {
  const reject = page.getByRole("button", { name: "Reject optional" });
  await reject.waitFor({ state: "visible", timeout: 2_500 }).catch(() => {});
  if (await reject.isVisible().catch(() => false)) await reject.click();
}

test("renders the complete bright storefront without broken media or serious accessibility issues", async ({
  page,
}) => {
  const browserErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(`console: ${message.text()}`);
  });
  page.on("pageerror", (error) => browserErrors.push(`page: ${error.message}`));

  await page.goto("/");

  await expect(page.getByRole("banner")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: /the archive starts with protection/i }),
  ).toBeVisible();
  await expect(page.getByRole("region", { name: /shop by collection/i })).toBeVisible();
  await expect(page.getByRole("region", { name: /curated for serious collections/i })).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
  await expectHealthyPage(page);
  expect(browserErrors).toEqual([]);
});

test("supports the core home to catalog to product-detail journey", async ({ page }) => {
  await page.goto("/");
  await dismissPrivacy(page);
  await page.getByRole("link", { name: /^shop protection$/i }).first().click();

  await expect(page).toHaveURL(/\/collections\/all\/$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "All protection" })).toBeVisible();
  await expect(page.getByText(/117 products.*5 categories/i)).toBeVisible();

  await page.getByRole("link", { name: /view .+/i }).first().click();
  await expect(page).toHaveURL(/\/products\/[a-z0-9-]+\/$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: "Description" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Product specifications" })).toBeVisible();
  await expect(page.getByRole("region", { name: "Related protection" })).toBeVisible();
  await expect(page.getByRole("link", { name: /back to catalog/i })).toBeVisible();
  await expectHealthyPage(page);
});
