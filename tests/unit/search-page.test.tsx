import { render, screen } from "@testing-library/react";
import { SearchResults } from "@/src/components/search/search-results";
import { catalog } from "@/src/data/catalog";

describe("search results", () => {
  it("shows a query, result count and real product cards", () => {
    render(
      <SearchResults query="comic" products={catalog.slice(0, 3)} total={3} />,
    );

    expect(screen.getByRole("searchbox", { name: /search the catalog/i })).toHaveValue(
      "comic",
    );
    expect(screen.getByText("3 results")).toBeVisible();
    expect(screen.getAllByRole("link", { name: /view /i })).toHaveLength(3);
  });

  it("offers recovery routes when no products match", () => {
    render(<SearchResults query="missing" products={[]} total={0} />);

    expect(screen.getByRole("heading", { name: /no protection gear matched/i })).toBeVisible();
    expect(screen.getByRole("link", { name: /browse all products/i })).toHaveAttribute(
      "href",
      "/collections/all/",
    );
    expect(screen.getAllByRole("link", { name: /protection|storage|systems/i })).toHaveLength(5);
  });
});
