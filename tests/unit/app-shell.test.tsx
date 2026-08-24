import { render, screen, within } from "@testing-library/react";
import HomePage from "@/app/page";
import { catalog } from "@/src/data/catalog";

it("presents VAULTED as a brand storefront with a clear shopping action", () => {
  render(<HomePage />);

  expect(
    screen.getByRole("heading", { name: /the archive starts with protection/i }),
  ).toBeVisible();
  expect(screen.getByRole("link", { name: /shop protection/i })).toHaveAttribute(
    "href",
    "/collections/all/",
  );
  expect(screen.getByText(/^protection only$/i)).toBeVisible();
});

it("shows three real catalog products in the homepage hero", () => {
  render(<HomePage />);
  const hero = screen.getByRole("region", {
    name: /the archive starts with protection/i,
  });
  const productLinks = within(hero)
    .getAllByRole("link")
    .filter((link) => link.getAttribute("href")?.startsWith("/products/"));

  expect(productLinks).toHaveLength(3);
});

it("offers all five approved protection categories", () => {
  render(<HomePage />);
  const categories = screen.getByRole("region", { name: /shop by collection/i });

  for (const categoryName of [
    "Card protection",
    "Graded storage",
    "Binder systems",
    "Comic protection",
    "Coin & stamp storage",
  ]) {
    expect(within(categories).getByRole("link", { name: categoryName })).toBeVisible();
  }
});

it("features only products from the licensed runtime catalog", () => {
  render(<HomePage />);
  const featured = screen.getByRole("region", { name: /curated for serious collections/i });
  const productLinks = within(featured).getAllByRole("link", {
    name: /view .+/i,
  });
  const catalogHrefs = new Set(
    catalog.map((product) => `/products/${product.handle}/`),
  );

  expect(productLinks.length).toBeGreaterThanOrEqual(4);
  for (const link of productLinks) {
    expect(catalogHrefs.has(link.getAttribute("href") ?? "")).toBe(true);
  }
});

it("includes educational and trust content", () => {
  render(<HomePage />);

  expect(
    screen.getByRole("heading", { name: /materials\. compatibility\. confidence\./i }),
  ).toBeVisible();
  expect(screen.getByText(/approved source records/i)).toBeVisible();
  expect(screen.getByRole("heading", { name: "7-day returns" })).toBeVisible();
});
