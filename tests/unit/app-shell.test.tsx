import { render, screen } from "@testing-library/react";
import HomePage from "@/app/page";

it("renders the approved brand and positioning", () => {
  render(<HomePage />);
  expect(screen.getByRole("heading", { name: /protect what matters/i })).toBeVisible();
  expect(screen.getByText(/protection gear only/i)).toBeVisible();
});
