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

it("exposes brand, category, guide and primary shopping navigation", () => {
  const { container } = render(<SiteHeader />);

  expect(screen.getByRole("link", { name: "VAULTED" })).toHaveAttribute(
    "href",
    "/",
  );
  expect(screen.getByRole("link", { name: "Categories" })).toHaveAttribute(
    "href",
    "/#categories",
  );
  expect(screen.getByRole("link", { name: "Protection guide" })).toHaveAttribute(
    "href",
    "/protection-guide/",
  );
  expect(screen.getByRole("link", { name: "About" })).toHaveAttribute(
    "href",
    "/#about",
  );
  expect(screen.getByRole("link", { name: "Shop protection" })).toHaveAttribute(
    "href",
    "/collections/all/",
  );
  expectEveryInternalRouteToUseNextLink(container);
});

it("exposes search, account, cart and service routes in the commerce header", () => {
  render(<SiteHeader />);

  expect(
    screen.getByRole("search", { name: "Site search" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("searchbox", { name: /search protection gear/i })).toHaveAttribute(
    "name",
    "q",
  );
  expect(screen.getByRole("link", { name: /sign in/i })).toHaveAttribute(
    "href",
    "/login/",
  );
  expect(screen.getByRole("link", { name: /cart/i })).toHaveAttribute(
    "href",
    "/cart/",
  );
  expect(screen.getByRole("link", { name: /track order/i })).toHaveAttribute(
    "href",
    "/track-order/",
  );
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
    within(navigation).getByRole("link", { name: "Categories" }),
  ).toHaveAttribute("href", "/#categories");
  expect(
    within(navigation).getByRole("link", { name: "Protection guide" }),
  ).toHaveAttribute("href", "/protection-guide/");
  expect(
    within(navigation).getByRole("link", { name: "About" }),
  ).toHaveAttribute("href", "/#about");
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
  const aboutLink = screen.getByRole("link", { name: "About" });

  expect(closeButton).toHaveFocus();

  await user.tab({ shift: true });
  expect(aboutLink).toHaveFocus();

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
    const categoryLink = screen.getByRole("link", { name: "Categories" });
    categoryLink.addEventListener(
      "click",
      (event) => {
        event.preventDefault();
        destination.focus();
      },
      { once: true },
    );
    await user.click(categoryLink);

    expect(
      screen.queryByRole("dialog", { name: "Navigation" }),
    ).not.toBeInTheDocument();
    expect(destination).toHaveFocus();
  } finally {
    destination.remove();
  }
});

it("keeps the primary shopping action visible beside the mobile menu", async () => {
  const user = userEvent.setup();
  render(<SiteHeader />);

  await user.click(screen.getByRole("button", { name: "Menu" }));
  const dialog = screen.getByRole("dialog", { name: "Navigation" });

  expect(
    within(dialog).queryByRole("link", { name: "Shop protection" }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("link", { name: "Shop protection" })).toHaveAttribute(
    "href",
    "/collections/all/",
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

it("exposes complete storefront and brand footer navigation", () => {
  const { container } = render(<SiteFooter />);
  const explore = screen.getByRole("navigation", { name: "Explore" });
  const brand = screen.getByRole("navigation", { name: "Brand" });

  expect(
    within(explore).getByRole("link", { name: "All protection" }),
  ).toHaveAttribute("href", "/collections/all/");
  expect(
    within(explore).getByRole("link", { name: "Shop by collection" }),
  ).toHaveAttribute("href", "/#categories");
  expect(
    within(explore).getByRole("link", { name: "Protection guide" }),
  ).toHaveAttribute("href", "/#guide");
  expect(
    within(brand).getByRole("link", { name: "Our promise" }),
  ).toHaveAttribute("href", "/#about");
  expect(
    within(brand).getByRole("link", { name: "Protection-only catalog" }),
  ).toHaveAttribute("href", "/#guide");
  expectEveryInternalRouteToUseNextLink(container);
});

it("exposes help, account, company and policy footer navigation", () => {
  render(<SiteFooter />);

  const help = screen.getByRole("navigation", { name: "Help" });
  const account = screen.getByRole("navigation", { name: "Account" });
  const policies = screen.getByRole("navigation", { name: "Policies" });

  expect(within(help).getByRole("link", { name: "Contact" })).toHaveAttribute(
    "href",
    "/contact/",
  );
  expect(within(account).getByRole("link", { name: "Create account" })).toHaveAttribute(
    "href",
    "/register/",
  );
  expect(
    within(policies).getByRole("link", { name: "Returns & refunds" }),
  ).toHaveAttribute("href", "/policies/returns/");
  expect(
    within(policies).getByRole("link", { name: "Privacy" }),
  ).toHaveAttribute("href", "/policies/privacy/");
});

it("shows five accepted payment methods", () => {
  render(<SiteFooter />);

  const paymentMethods = screen.getByRole("group", {
    name: "Accepted payment methods",
  });

  for (const method of [
    "Visa",
    "Mastercard",
    "American Express",
    "PayPal",
    "Apple Pay",
  ]) {
    expect(
      within(paymentMethods).getByRole("img", { name: method }),
    ).toBeInTheDocument();
  }
});

it("publishes the approved business identity in the footer", () => {
  render(<SiteFooter />);

  expect(screen.getByText("GERANO VELTIS LLC")).toBeVisible();
  expect(
    screen.getByText(/5440 S 4420 W, Salt Lake City, UT 84118/i),
  ).toBeVisible();
  expect(screen.getByText(/Salt Lake County/i)).toBeVisible();
  expect(
    screen.getByRole("link", { name: "support@geranoveltis.com" }),
  ).toHaveAttribute("href", "mailto:support@geranoveltis.com");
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
