import { render, screen } from "@testing-library/react";
import NotFoundPage from "@/app/not-found";

it("offers useful recovery from an unknown route", () => {
  render(<NotFoundPage />);

  expect(screen.getByRole("heading", { name: /page not found/i })).toBeVisible();
  expect(screen.getByRole("link", { name: /all protection/i })).toHaveAttribute(
    "href",
    "/collections/all/",
  );
  expect(screen.getByRole("link", { name: /search/i })).toHaveAttribute(
    "href",
    "/search/",
  );
});
