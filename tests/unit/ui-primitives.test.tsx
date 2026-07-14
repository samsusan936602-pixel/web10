import { render, screen } from "@testing-library/react";
import { Button } from "@/src/components/ui/button";
import { Container } from "@/src/components/ui/container";
import { Price } from "@/src/components/ui/price";
import { StatusMessage } from "@/src/components/ui/status-message";

it("renders a real button and a USD price", () => {
  render(
    <>
      <Button>Shop now</Button>
      <Price amount={2499} currency="USD" />
    </>,
  );

  expect(screen.getByRole("button", { name: "Shop now" })).toBeEnabled();
  expect(screen.getByText("$24.99")).toBeVisible();
});

it("renders a container as the requested semantic element", () => {
  render(
    <Container as="section" aria-label="Archive" className="featured">
      Protected collection
    </Container>,
  );

  expect(screen.getByRole("region", { name: "Archive" })).toHaveClass("container", "featured");
});

it("announces non-error feedback as a status", () => {
  render(<StatusMessage>Saved for this session</StatusMessage>);

  expect(screen.getByRole("status")).toHaveAttribute("data-tone", "info");
});

it("announces error feedback as an alert", () => {
  render(<StatusMessage tone="error">Enter a valid email address</StatusMessage>);

  expect(screen.getByRole("alert")).toHaveAttribute("data-tone", "error");
});
