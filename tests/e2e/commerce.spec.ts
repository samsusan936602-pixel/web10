import { expect, test, type Page } from "@playwright/test";

async function dismissPrivacy(page: Page) {
  const reject = page.getByRole("button", { name: "Reject optional" });
  await reject.waitFor({ state: "visible", timeout: 2_500 }).catch(() => {});
  if (await reject.isVisible().catch(() => false)) await reject.click();
}

test("searches the real catalog and recovers from no results", async ({ page }) => {
  await page.goto("/");
  await dismissPrivacy(page);

  const search = page.getByRole("searchbox", { name: "Search protection gear" });
  await search.fill("comic");
  await page.getByRole("button", { name: "Submit search" }).click();

  await expect(page).toHaveURL(/\/search\/\?q=comic/);
  await expect(page.getByText(/\d+ results/)).toBeVisible();
  await expect(page.getByRole("link", { name: /view /i }).first()).toBeVisible();

  await page.getByRole("searchbox", { name: "Search the catalog" }).fill(
    "not-a-vaulted-product",
  );
  await page.getByRole("button", { name: "Search", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: /no protection gear matched/i }),
  ).toBeVisible();
});

test("adds a product and updates the persistent local cart", async ({ page }) => {
  await page.goto("/");
  await dismissPrivacy(page);
  await page.getByRole("link", { name: /view /i }).first().click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText("Added to cart.")).toBeVisible();
  await page.getByRole("link", { name: /cart, 1 item/i }).click();

  await expect(page).toHaveURL(/\/cart\/$/, { timeout: 20_000 });
  await expect(page.getByRole("heading", { name: /review your protection/i })).toBeVisible();
  await expect(page.getByText(/shipping, tax and other required fees/i)).toBeVisible();
  await page.getByRole("button", { name: "Clear cart" }).click();
  await expect(page.getByRole("heading", { name: /your cart is ready when you are/i })).toBeVisible();
});

test("guest can reach checkout from a persistent cart", async ({ page }) => {
  await page.goto("/");
  await dismissPrivacy(page);
  await page.getByRole("link", { name: /view /i }).first().click();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await page.getByRole("link", { name: /cart, 1 item/i }).click();
  await page.getByRole("link", { name: "Checkout" }).click();

  await expect(page).toHaveURL(/\/checkout\/$/);
  await expect(page.getByRole("heading", { name: "Complete your order" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Order summary" })).toBeVisible();
});

test("registers, signs out and signs into an account", async ({ page }) => {
  await page.goto("/register/");
  await dismissPrivacy(page);
  const registration = page.getByRole("main");
  await registration.getByLabel("Email address").fill("collector@example.com");
  await registration.getByLabel("Password").fill("Archive-Only-123");
  await registration.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/account\/$/);
  await expect(page.getByRole("heading", { name: /welcome, collector/i })).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByText(/sign in to view your account/i)).toBeVisible();

  await page.goto("/login/");
  const login = page.getByRole("main");
  await login.getByLabel("Email address").fill("collector@example.com");
  await login.getByLabel("Password").fill("Archive-Only-123");
  await login.getByRole("button", { name: "Sign in", exact: true }).click();
  await expect(page).toHaveURL(/\/account\/$/);
});
