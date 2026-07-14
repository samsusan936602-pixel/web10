import { StrictMode, type ComponentProps } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { vi } from "vitest";
import RootLayout from "@/app/layout";
import { MobileNavigation } from "@/src/components/layout/mobile-navigation";
import { SiteFooter } from "@/src/components/layout/site-footer";
import { SiteHeader } from "@/src/components/layout/site-header";

vi.mock("next/link", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/link")>();
  const { forwardRef } = await import("react");
  const NextLink = actual.default;
  const TrackedLink = forwardRef<
    HTMLAnchorElement,
    ComponentProps<typeof NextLink>
  >(function TrackedLink(props, ref) {
    return <NextLink {...props} data-next-link="" ref={ref} />;
  });

  return { ...actual, default: TrackedLink };
});

function expectEveryInternalRouteToUseNextLink(container: HTMLElement) {
  const internalLinks = Array.from(container.querySelectorAll("a")).filter(
    (link) => link.getAttribute("href")?.startsWith("/"),
  );

  expect(internalLinks.length).toBeGreaterThan(0);
  for (const link of internalLinks) {
    expect(link).toHaveAttribute("data-next-link");
  }
}

it("exposes shopping, search, account and cart navigation", () => {
  const { container } = render(<SiteHeader />);

  expect(screen.getByRole("link", { name: "VAULTED" })).toHaveAttribute(
    "href",
    "/",
  );
  expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute(
    "href",
    "/collections/all/",
  );
  expect(screen.getByRole("link", { name: "Search" })).toHaveAttribute(
    "href",
    "/search/",
  );
  expect(screen.getByRole("link", { name: "Account" })).toHaveAttribute(
    "href",
    "/account/",
  );
  expect(screen.getByRole("link", { name: /cart/i })).toHaveAttribute(
    "href",
    "/cart/",
  );
  expectEveryInternalRouteToUseNextLink(container);
});

it("opens the mobile navigation dialog", async () => {
  const user = userEvent.setup();
  render(<MobileNavigation />);

  await user.click(screen.getByRole("button", { name: "Menu" }));

  expect(screen.getByRole("dialog", { name: "Navigation" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
});

it("restores focus to Menu after an explicit close", async () => {
  const user = userEvent.setup();
  render(<MobileNavigation />);
  const menuButton = screen.getByRole("button", { name: "Menu" });

  await user.click(menuButton);
  await user.click(screen.getByRole("button", { name: "Close menu" }));

  expect(
    screen.queryByRole("dialog", { name: "Navigation" }),
  ).not.toBeInTheDocument();
  expect(menuButton).toHaveFocus();
});

it("exposes mobile navigation routes as Next links with exact export hrefs", async () => {
  const user = userEvent.setup();
  const { container } = render(<MobileNavigation />);

  await user.click(screen.getByRole("button", { name: "Menu" }));
  const navigation = screen.getByRole("navigation", { name: "Mobile" });

  expect(
    within(navigation).getByRole("link", { name: "Shop" }),
  ).toHaveAttribute("href", "/collections/all/");
  expect(
    within(navigation).getByRole("link", { name: "Collections" }),
  ).toHaveAttribute("href", "/collections/");
  expect(
    within(navigation).getByRole("link", { name: "Protection Guide" }),
  ).toHaveAttribute("href", "/guides/protection/");
  expect(
    within(navigation).getByRole("link", { name: "Journal" }),
  ).toHaveAttribute("href", "/journal/");
  expect(
    within(navigation).getByRole("link", { name: "Account" }),
  ).toHaveAttribute("href", "/account/");
  expectEveryInternalRouteToUseNextLink(container);
});

it("restores focus to Menu after Escape", async () => {
  const user = userEvent.setup();
  render(<MobileNavigation />);
  const menuButton = screen.getByRole("button", { name: "Menu" });

  await user.click(menuButton);
  await user.keyboard("{Escape}");

  expect(
    screen.queryByRole("dialog", { name: "Navigation" }),
  ).not.toBeInTheDocument();
  expect(menuButton).toHaveFocus();
});

it("locks body scrolling while open and restores the prior style", async () => {
  const user = userEvent.setup();
  const originalOverflow = document.body.style.overflow;
  document.body.style.overflow = "clip";
  const { unmount } = render(<MobileNavigation />);

  try {
    await user.click(screen.getByRole("button", { name: "Menu" }));
    expect(document.body).toHaveStyle({ overflow: "hidden" });

    await user.click(screen.getByRole("button", { name: "Close menu" }));
    expect(document.body).toHaveStyle({ overflow: "clip" });
  } finally {
    unmount();
    document.body.style.overflow = originalOverflow;
  }
});

it("does not try to restore focus when the Menu trigger is disconnected", async () => {
  const user = userEvent.setup();
  render(<MobileNavigation />);
  const menuButton = screen.getByRole("button", { name: "Menu" });
  const focus = vi.spyOn(menuButton, "focus");

  await user.click(menuButton);
  focus.mockClear();
  menuButton.remove();
  await user.keyboard("{Escape}");

  expect(focus).not.toHaveBeenCalled();
});

it("moves focus into the dialog and traps Tab in both directions", async () => {
  const user = userEvent.setup();
  render(<MobileNavigation />);

  await user.click(screen.getByRole("button", { name: "Menu" }));
  const closeButton = screen.getByRole("button", { name: "Close menu" });
  const accountLink = screen.getByRole("link", { name: "Account" });

  expect(closeButton).toHaveFocus();

  await user.tab({ shift: true });
  expect(accountLink).toHaveFocus();

  await user.tab();
  expect(closeButton).toHaveFocus();
});

it("closes after navigation without overriding destination focus", async () => {
  const user = userEvent.setup();
  render(<MobileNavigation />);
  const destination = document.createElement("button");
  destination.textContent = "Destination heading";
  document.body.append(destination);

  try {
    await user.click(screen.getByRole("button", { name: "Menu" }));
    const shopLink = screen.getByRole("link", { name: "Shop" });
    shopLink.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        destination.focus();
      },
      { once: true },
    );
    await user.click(shopLink);

    expect(
      screen.queryByRole("dialog", { name: "Navigation" }),
    ).not.toBeInTheDocument();
    expect(destination).toHaveFocus();
  } finally {
    destination.remove();
  }
});

it("keeps mobile Search and Cart outside the navigation dialog", async () => {
  const user = userEvent.setup();
  render(<SiteHeader />);

  await user.click(screen.getByRole("button", { name: "Menu" }));
  const dialog = screen.getByRole("dialog", { name: "Navigation" });

  expect(
    within(dialog).queryByRole("link", { name: "Search" }),
  ).not.toBeInTheDocument();
  expect(
    within(dialog).queryByRole("link", { name: /cart/i }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Search" })).toHaveAttribute(
    "href",
    "/search/",
  );
  expect(screen.getByRole("link", { name: /cart/i })).toHaveAttribute(
    "href",
    "/cart/",
  );
});

it("restores body scrolling when Strict Mode unmounts an open dialog", async () => {
  const user = userEvent.setup();
  const originalOverflow = document.body.style.overflow;
  document.body.style.overflow = "auto";
  const { unmount } = render(
    <StrictMode>
      <MobileNavigation />
    </StrictMode>,
  );

  try {
    await user.click(screen.getByRole("button", { name: "Menu" }));
    expect(document.body).toHaveStyle({ overflow: "hidden" });

    unmount();
    expect(document.body).toHaveStyle({ overflow: "auto" });
  } finally {
    unmount();
    document.body.style.overflow = originalOverflow;
  }
});

it("exposes customer service and legal footer navigation", () => {
  const { container } = render(<SiteFooter />);
  const customerService = screen.getByRole("navigation", {
    name: "Customer service",
  });
  const legal = screen.getByRole("navigation", { name: "Legal" });

  expect(
    within(customerService).getByRole("link", { name: "Shipping & Delivery" }),
  ).toHaveAttribute("href", "/policies/shipping/");
  expect(
    within(customerService).getByRole("link", { name: "Returns & Refunds" }),
  ).toHaveAttribute("href", "/policies/returns/");
  expect(
    within(customerService).getByRole("link", { name: "Contact Us" }),
  ).toHaveAttribute("href", "/contact/");
  expect(
    within(legal).getByRole("link", { name: "Policy Center" }),
  ).toHaveAttribute("href", "/policies/");
  expect(
    within(legal).getByRole("link", { name: "Privacy Policy" }),
  ).toHaveAttribute("href", "/policies/privacy/");
  expect(
    within(legal).getByRole("link", { name: "Your Privacy Choices" }),
  ).toHaveAttribute("href", "/privacy-choices/");
  expect(
    within(legal).getByRole("link", { name: "Accessibility" }),
  ).toHaveAttribute("href", "/policies/accessibility/");
  expectEveryInternalRouteToUseNextLink(container);
});

it("wires the header, skip target and footer into the static root shell", () => {
  const markup = renderToStaticMarkup(
    <RootLayout>
      <main>Page body</main>
    </RootLayout>,
  );
  const shell = new DOMParser().parseFromString(markup, "text/html");
  const skipLink = shell.querySelector<HTMLAnchorElement>(
    'a[href="#main-content"]',
  );
  const mainContent = shell.querySelector<HTMLElement>("#main-content");

  expect(skipLink?.textContent).toBe("Skip to main content");
  expect(mainContent?.getAttribute("tabindex")).toBe("-1");
  expect(mainContent?.textContent).toContain("Page body");
  expect(shell.querySelector("header")).not.toBeNull();
  expect(shell.querySelector("footer")).not.toBeNull();
});
