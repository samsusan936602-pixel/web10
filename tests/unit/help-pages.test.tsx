import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactPage from "@/app/contact/page";
import FaqPage from "@/app/faq/page";
import ProtectionGuidePage from "@/app/protection-guide/page";
import TrackOrderPage from "@/app/track-order/page";

it("provides a formal contact flow", async () => {
  const user = userEvent.setup();
  render(<ContactPage />);
  expect(screen.getByRole("heading", { name: "Contact" })).toBeVisible();
  expect(screen.getByText(/product compatibility, order, delivery/i)).toBeVisible();
  expect(screen.getByText("GERANO VELTIS LLC")).toBeVisible();
  expect(screen.getByText(/5440 S 4420 W, Salt Lake City, UT 84118/i)).toBeVisible();
  expect(
    screen.getByRole("link", { name: "support@geranoveltis.com" }),
  ).toHaveAttribute("href", "mailto:support@geranoveltis.com");
  await user.type(screen.getByLabelText("Email address"), "collector@example.com");
  await user.type(screen.getByLabelText("Message"), "I need help choosing a holder.");
  await user.click(screen.getByRole("button", { name: "Send message" }));
  expect(screen.getByText(/message has been submitted/i)).toBeVisible();
});

it("provides a formal tracking flow", () => {
  render(<TrackOrderPage />);
  expect(screen.getByRole("heading", { name: "Track order" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Track shipment" })).toBeVisible();
});

it("publishes FAQ and protection guidance", () => {
  const { unmount } = render(<FaqPage />);
  expect(screen.getByRole("heading", { name: /frequently asked questions/i })).toBeVisible();
  expect(screen.getByText(/117 published products/i)).toBeVisible();
  unmount();

  render(<ProtectionGuidePage />);
  expect(screen.getByRole("heading", { name: /protect with evidence/i })).toBeVisible();
  expect(
    screen.getByRole("heading", { level: 2, name: /measure before choosing/i }),
  ).toBeVisible();
});
