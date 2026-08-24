import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

describe("approved Archive House homepage", () => {
  it("leads with the selected brand narrative and primary actions", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /the archive starts with protection/i,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("link", { name: "Shop protection" }),
    ).toHaveAttribute("href", "/collections/all/");
    expect(
      screen.getByRole("link", { name: "Explore the guide" }),
    ).toHaveAttribute("href", "/protection-guide/");
  });

  it("renders exactly five consistently structured category entrances", () => {
    render(<HomePage />);

    const categoryEntries = screen.getAllByTestId("category-entry");
    expect(categoryEntries).toHaveLength(5);
    for (const entry of categoryEntries) {
      expect(entry).toHaveAttribute("data-category-layout", "aligned");
    }
  });

  it("presents featured catalog and protection education", () => {
    render(<HomePage />);

    expect(
      screen.getByRole("heading", {
        name: /curated for serious collections/i,
      }),
    ).toBeVisible();
    expect(screen.getByText(/browse all 117 products/i)).toBeVisible();
    expect(
      screen.getByRole("heading", {
        name: /materials\. compatibility\. confidence\./i,
      }),
    ).toBeVisible();
    expect(
      screen.getByRole("heading", { name: /a simple process that preserves what matters/i }),
    ).toBeVisible();
  });
});
