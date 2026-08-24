import { render, screen, within } from "@testing-library/react";
import CatalogPage from "@/app/collections/all/page";
import { catalog } from "@/src/data/catalog";

it("groups the licensed catalog with at least 20 products in every approved category", () => {
  render(<CatalogPage />);

  expect(screen.getByRole("heading", { name: "All protection" })).toBeVisible();
  expect(screen.getAllByRole("link", { name: /view .+/i })).toHaveLength(catalog.length);

  for (const category of [
    "Card protection",
    "Graded storage",
    "Binder systems",
    "Comic protection",
    "Coin & stamp storage",
  ]) {
    const region = screen.getByRole("region", { name: category });
    expect(within(region).getAllByRole("article").length).toBeGreaterThanOrEqual(20);
  }
}, 15_000);
