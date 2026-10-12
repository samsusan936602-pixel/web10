# Foundation Task 4 Review Package (Re-review)

Base: 3db48d058dd9aae59caf8b84f78c28a2869b0dae
Head: 0047ec9abd2defe014c1408aa642fee7a1667e44

## Commits
`	ext
0047ec9 fix: address shell navigation review
cb71216 feat: add vaulted application shell
`

## Diff stat
`	ext
 app/layout.tsx                              |  13 +-
 src/components/layout/mobile-navigation.tsx | 146 ++++++++++++++
 src/components/layout/site-footer.tsx       |  46 +++++
 src/components/layout/site-header.tsx       |  45 +++++
 tests/setup.ts                              |   2 +
 tests/unit/site-shell.test.tsx              | 299 ++++++++++++++++++++++++++++
 6 files changed, 550 insertions(+), 1 deletion(-)
`

## Diff
`diff
diff --git a/app/layout.tsx b/app/layout.tsx
index 8ab4b3d..2132488 100644
--- a/app/layout.tsx
+++ b/app/layout.tsx
@@ -1,18 +1,29 @@
 import "@fontsource/instrument-serif";
 import "@fontsource-variable/manrope";
 import "./globals.css";
 import type { Metadata } from "next";
 import type { ReactNode } from "react";
+import { SiteFooter } from "@/src/components/layout/site-footer";
+import { SiteHeader } from "@/src/components/layout/site-header";
 
 export const metadata: Metadata = {
   title: { default: "VAULTED", template: "%s | VAULTED" },
   description: "Storage and display gear for cards, comics and collectibles.",
 };
 
 export default function RootLayout({ children }: { children: ReactNode }) {
   return (
     <html lang="en">
-      <body>{children}</body>
+      <body>
+        <a className="skip-link" href="#main-content">
+          Skip to main content
+        </a>
+        <SiteHeader />
+        <div id="main-content" tabIndex={-1}>
+          {children}
+        </div>
+        <SiteFooter />
+      </body>
     </html>
   );
 }
diff --git a/src/components/layout/mobile-navigation.tsx b/src/components/layout/mobile-navigation.tsx
new file mode 100644
index 0000000..9f7fc37
--- /dev/null
+++ b/src/components/layout/mobile-navigation.tsx
@@ -0,0 +1,146 @@
+"use client";
+
+import Link from "next/link";
+import { useCallback, useEffect, useRef, useState } from "react";
+import { Button } from "@/src/components/ui/button";
+
+const mobileLinks = [
+  ["Shop", "/collections/all/"],
+  ["Collections", "/collections/"],
+  ["Protection Guide", "/guides/protection/"],
+  ["Journal", "/journal/"],
+  ["Account", "/account/"],
+] as const;
+
+type CloseReason = "dismiss" | "navigation";
+
+export function MobileNavigation() {
+  const [open, setOpen] = useState(false);
+  const dialogRef = useRef<HTMLDivElement>(null);
+  const menuButtonRef = useRef<HTMLButtonElement>(null);
+  const wasOpenRef = useRef(open);
+  const closeReasonRef = useRef<CloseReason | null>(null);
+
+  const closeNavigation = useCallback((reason: CloseReason) => {
+    closeReasonRef.current = reason;
+    setOpen(false);
+  }, []);
+
+  useEffect(() => {
+    if (!open) return;
+
+    const previousOverflow = document.body.style.overflow;
+    document.body.style.overflow = "hidden";
+
+    function handleKeyDown(event: KeyboardEvent) {
+      if (event.key === "Escape") {
+        event.preventDefault();
+        closeNavigation("dismiss");
+        return;
+      }
+
+      if (event.key === "Tab") {
+        const dialog = dialogRef.current;
+        if (!dialog) return;
+
+        const focusableElements = Array.from(
+          dialog.querySelectorAll<HTMLElement>(
+            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
+          ),
+        );
+        const firstElement = focusableElements.at(0);
+        const lastElement = focusableElements.at(-1);
+        if (!firstElement || !lastElement) {
+          event.preventDefault();
+          return;
+        }
+
+        const focusIsOutside = !dialog.contains(document.activeElement);
+        if (
+          event.shiftKey &&
+          (document.activeElement === firstElement || focusIsOutside)
+        ) {
+          event.preventDefault();
+          lastElement.focus();
+        } else if (
+          !event.shiftKey &&
+          (document.activeElement === lastElement || focusIsOutside)
+        ) {
+          event.preventDefault();
+          firstElement.focus();
+        }
+      }
+    }
+
+    document.addEventListener("keydown", handleKeyDown);
+    return () => {
+      document.removeEventListener("keydown", handleKeyDown);
+      document.body.style.overflow = previousOverflow;
+    };
+  }, [closeNavigation, open]);
+
+  useEffect(() => {
+    if (wasOpenRef.current && !open) {
+      const closeReason = closeReasonRef.current;
+      closeReasonRef.current = null;
+
+      if (closeReason === "dismiss") {
+        const menuButton = menuButtonRef.current;
+        if (menuButton?.isConnected) {
+          menuButton.focus();
+        }
+      }
+    }
+    wasOpenRef.current = open;
+  }, [open]);
+
+  return (
+    <div className="md:hidden">
+      <button
+        ref={menuButtonRef}
+        type="button"
+        className="min-h-11 rounded-[10px] bg-transparent px-3 py-3 font-semibold underline-offset-4 hover:underline"
+        aria-expanded={open}
+        aria-controls="mobile-menu"
+        onClick={() => {
+          if (open) {
+            closeNavigation("dismiss");
+          } else {
+            setOpen(true);
+          }
+        }}
+      >
+        Menu
+      </button>
+      {open ? (
+        <div
+          ref={dialogRef}
+          id="mobile-menu"
+          role="dialog"
+          aria-modal="true"
+          aria-label="Navigation"
+          className="fixed inset-0 z-50 bg-[var(--obsidian)] p-6 text-[var(--warm-white)]"
+        >
+          <Button
+            tone="quiet"
+            autoFocus
+            onClick={() => closeNavigation("dismiss")}
+          >
+            Close menu
+          </Button>
+          <nav aria-label="Mobile" className="mt-12 grid gap-6 text-3xl">
+            {mobileLinks.map(([label, href]) => (
+              <Link
+                key={href}
+                href={href}
+                onClick={() => closeNavigation("navigation")}
+              >
+                {label}
+              </Link>
+            ))}
+          </nav>
+        </div>
+      ) : null}
+    </div>
+  );
+}
diff --git a/src/components/layout/site-footer.tsx b/src/components/layout/site-footer.tsx
new file mode 100644
index 0000000..ef75ba8
--- /dev/null
+++ b/src/components/layout/site-footer.tsx
@@ -0,0 +1,46 @@
+import Link from "next/link";
+import { Container } from "@/src/components/ui/container";
+
+const customerServiceLinks = [
+  ["Shipping & Delivery", "/policies/shipping/"],
+  ["Returns & Refunds", "/policies/returns/"],
+  ["Contact Us", "/contact/"],
+] as const;
+
+const legalLinks = [
+  ["Policy Center", "/policies/"],
+  ["Privacy Policy", "/policies/privacy/"],
+  ["Your Privacy Choices", "/privacy-choices/"],
+  ["Accessibility", "/policies/accessibility/"],
+] as const;
+
+export function SiteFooter() {
+  return (
+    <footer className="bg-[var(--obsidian)] py-16 text-[var(--warm-white)]">
+      <Container className="grid gap-10 md:grid-cols-3">
+        <div className="space-y-3">
+          <strong className="tracking-[0.18em]">VAULTED</strong>
+          <p>
+            Storage &amp; display gear for cards, comics &amp; collectibles.
+          </p>
+        </div>
+        <nav aria-label="Customer service" className="grid content-start gap-3">
+          <strong>Customer service</strong>
+          {customerServiceLinks.map(([label, href]) => (
+            <Link key={href} href={href}>
+              {label}
+            </Link>
+          ))}
+        </nav>
+        <nav aria-label="Legal" className="grid content-start gap-3">
+          <strong>Legal</strong>
+          {legalLinks.map(([label, href]) => (
+            <Link key={href} href={href}>
+              {label}
+            </Link>
+          ))}
+        </nav>
+      </Container>
+    </footer>
+  );
+}
diff --git a/src/components/layout/site-header.tsx b/src/components/layout/site-header.tsx
new file mode 100644
index 0000000..2b61f55
--- /dev/null
+++ b/src/components/layout/site-header.tsx
@@ -0,0 +1,45 @@
+import Link from "next/link";
+import { Container } from "@/src/components/ui/container";
+import { MobileNavigation } from "./mobile-navigation";
+
+const primaryLinks = [
+  ["Shop", "/collections/all/"],
+  ["Collections", "/collections/"],
+  ["Protection Guide", "/guides/protection/"],
+  ["Journal", "/journal/"],
+] as const;
+
+export function SiteHeader() {
+  return (
+    <header className="bg-[var(--obsidian)] text-[var(--warm-white)]">
+      <p className="border-b border-white/10 py-2 text-center text-xs">
+        Protection gear only. No random packs.
+      </p>
+      <Container className="flex min-h-20 items-center justify-between gap-2">
+        <Link href="/" className="text-xl font-bold tracking-[0.18em]">
+          VAULTED
+        </Link>
+        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
+          {primaryLinks.map(([label, href]) => (
+            <Link key={href} href={href}>
+              {label}
+            </Link>
+          ))}
+        </nav>
+        <nav
+          aria-label="Utilities"
+          className="flex items-center gap-2 text-sm md:gap-4 md:text-base"
+        >
+          <Link href="/search/">Search</Link>
+          <Link href="/account/" className="hidden md:inline">
+            Account
+          </Link>
+          <Link href="/cart/">
+            Cart <span aria-label="0 items">(0)</span>
+          </Link>
+        </nav>
+        <MobileNavigation />
+      </Container>
+    </header>
+  );
+}
diff --git a/tests/setup.ts b/tests/setup.ts
index 215e080..0f2c2f7 100644
--- a/tests/setup.ts
+++ b/tests/setup.ts
@@ -1,3 +1,5 @@
 /// <reference types="vitest/globals" />
 
 import "@testing-library/jest-dom/vitest";
+
+process.env.__NEXT_TRAILING_SLASH = "true";
diff --git a/tests/unit/site-shell.test.tsx b/tests/unit/site-shell.test.tsx
new file mode 100644
index 0000000..80c14a9
--- /dev/null
+++ b/tests/unit/site-shell.test.tsx
@@ -0,0 +1,299 @@
+import { StrictMode, type ComponentProps } from "react";
+import { renderToStaticMarkup } from "react-dom/server";
+import { render, screen, within } from "@testing-library/react";
+import userEvent from "@testing-library/user-event";
+import { vi } from "vitest";
+import RootLayout from "@/app/layout";
+import { MobileNavigation } from "@/src/components/layout/mobile-navigation";
+import { SiteFooter } from "@/src/components/layout/site-footer";
+import { SiteHeader } from "@/src/components/layout/site-header";
+
+vi.mock("next/link", async (importOriginal) => {
+  const actual = await importOriginal<typeof import("next/link")>();
+  const { forwardRef } = await import("react");
+  const NextLink = actual.default;
+  const TrackedLink = forwardRef<
+    HTMLAnchorElement,
+    ComponentProps<typeof NextLink>
+  >(function TrackedLink(props, ref) {
+    return <NextLink {...props} data-next-link="" ref={ref} />;
+  });
+
+  return { ...actual, default: TrackedLink };
+});
+
+function expectEveryInternalRouteToUseNextLink(container: HTMLElement) {
+  const internalLinks = Array.from(container.querySelectorAll("a")).filter(
+    (link) => link.getAttribute("href")?.startsWith("/"),
+  );
+
+  expect(internalLinks.length).toBeGreaterThan(0);
+  for (const link of internalLinks) {
+    expect(link).toHaveAttribute("data-next-link");
+  }
+}
+
+it("exposes shopping, search, account and cart navigation", () => {
+  const { container } = render(<SiteHeader />);
+
+  expect(screen.getByRole("link", { name: "VAULTED" })).toHaveAttribute(
+    "href",
+    "/",
+  );
+  expect(screen.getByRole("link", { name: "Shop" })).toHaveAttribute(
+    "href",
+    "/collections/all/",
+  );
+  expect(screen.getByRole("link", { name: "Search" })).toHaveAttribute(
+    "href",
+    "/search/",
+  );
+  expect(screen.getByRole("link", { name: "Account" })).toHaveAttribute(
+    "href",
+    "/account/",
+  );
+  expect(screen.getByRole("link", { name: /cart/i })).toHaveAttribute(
+    "href",
+    "/cart/",
+  );
+  expectEveryInternalRouteToUseNextLink(container);
+});
+
+it("opens the mobile navigation dialog", async () => {
+  const user = userEvent.setup();
+  render(<MobileNavigation />);
+
+  await user.click(screen.getByRole("button", { name: "Menu" }));
+
+  expect(screen.getByRole("dialog", { name: "Navigation" })).toBeVisible();
+  expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute(
+    "aria-expanded",
+    "true",
+  );
+});
+
+it("restores focus to Menu after an explicit close", async () => {
+  const user = userEvent.setup();
+  render(<MobileNavigation />);
+  const menuButton = screen.getByRole("button", { name: "Menu" });
+
+  await user.click(menuButton);
+  await user.click(screen.getByRole("button", { name: "Close menu" }));
+
+  expect(
+    screen.queryByRole("dialog", { name: "Navigation" }),
+  ).not.toBeInTheDocument();
+  expect(menuButton).toHaveFocus();
+});
+
+it("exposes mobile navigation routes as Next links with exact export hrefs", async () => {
+  const user = userEvent.setup();
+  const { container } = render(<MobileNavigation />);
+
+  await user.click(screen.getByRole("button", { name: "Menu" }));
+  const navigation = screen.getByRole("navigation", { name: "Mobile" });
+
+  expect(
+    within(navigation).getByRole("link", { name: "Shop" }),
+  ).toHaveAttribute("href", "/collections/all/");
+  expect(
+    within(navigation).getByRole("link", { name: "Collections" }),
+  ).toHaveAttribute("href", "/collections/");
+  expect(
+    within(navigation).getByRole("link", { name: "Protection Guide" }),
+  ).toHaveAttribute("href", "/guides/protection/");
+  expect(
+    within(navigation).getByRole("link", { name: "Journal" }),
+  ).toHaveAttribute("href", "/journal/");
+  expect(
+    within(navigation).getByRole("link", { name: "Account" }),
+  ).toHaveAttribute("href", "/account/");
+  expectEveryInternalRouteToUseNextLink(container);
+});
+
+it("restores focus to Menu after Escape", async () => {
+  const user = userEvent.setup();
+  render(<MobileNavigation />);
+  const menuButton = screen.getByRole("button", { name: "Menu" });
+
+  await user.click(menuButton);
+  await user.keyboard("{Escape}");
+
+  expect(
+    screen.queryByRole("dialog", { name: "Navigation" }),
+  ).not.toBeInTheDocument();
+  expect(menuButton).toHaveFocus();
+});
+
+it("locks body scrolling while open and restores the prior style", async () => {
+  const user = userEvent.setup();
+  const originalOverflow = document.body.style.overflow;
+  document.body.style.overflow = "clip";
+  const { unmount } = render(<MobileNavigation />);
+
+  try {
+    await user.click(screen.getByRole("button", { name: "Menu" }));
+    expect(document.body).toHaveStyle({ overflow: "hidden" });
+
+    await user.click(screen.getByRole("button", { name: "Close menu" }));
+    expect(document.body).toHaveStyle({ overflow: "clip" });
+  } finally {
+    unmount();
+    document.body.style.overflow = originalOverflow;
+  }
+});
+
+it("does not try to restore focus when the Menu trigger is disconnected", async () => {
+  const user = userEvent.setup();
+  render(<MobileNavigation />);
+  const menuButton = screen.getByRole("button", { name: "Menu" });
+  const focus = vi.spyOn(menuButton, "focus");
+
+  await user.click(menuButton);
+  focus.mockClear();
+  menuButton.remove();
+  await user.keyboard("{Escape}");
+
+  expect(focus).not.toHaveBeenCalled();
+});
+
+it("moves focus into the dialog and traps Tab in both directions", async () => {
+  const user = userEvent.setup();
+  render(<MobileNavigation />);
+
+  await user.click(screen.getByRole("button", { name: "Menu" }));
+  const closeButton = screen.getByRole("button", { name: "Close menu" });
+  const accountLink = screen.getByRole("link", { name: "Account" });
+
+  expect(closeButton).toHaveFocus();
+
+  await user.tab({ shift: true });
+  expect(accountLink).toHaveFocus();
+
+  await user.tab();
+  expect(closeButton).toHaveFocus();
+});
+
+it("closes after navigation without overriding destination focus", async () => {
+  const user = userEvent.setup();
+  render(<MobileNavigation />);
+  const destination = document.createElement("button");
+  destination.textContent = "Destination heading";
+  document.body.append(destination);
+
+  try {
+    await user.click(screen.getByRole("button", { name: "Menu" }));
+    const shopLink = screen.getByRole("link", { name: "Shop" });
+    shopLink.addEventListener(
+      "click",
+      (event) => {
+        event.preventDefault();
+        destination.focus();
+      },
+      { once: true },
+    );
+    await user.click(shopLink);
+
+    expect(
+      screen.queryByRole("dialog", { name: "Navigation" }),
+    ).not.toBeInTheDocument();
+    expect(destination).toHaveFocus();
+  } finally {
+    destination.remove();
+  }
+});
+
+it("keeps mobile Search and Cart outside the navigation dialog", async () => {
+  const user = userEvent.setup();
+  render(<SiteHeader />);
+
+  await user.click(screen.getByRole("button", { name: "Menu" }));
+  const dialog = screen.getByRole("dialog", { name: "Navigation" });
+
+  expect(
+    within(dialog).queryByRole("link", { name: "Search" }),
+  ).not.toBeInTheDocument();
+  expect(
+    within(dialog).queryByRole("link", { name: /cart/i }),
+  ).not.toBeInTheDocument();
+  expect(screen.getByRole("link", { name: "Search" })).toHaveAttribute(
+    "href",
+    "/search/",
+  );
+  expect(screen.getByRole("link", { name: /cart/i })).toHaveAttribute(
+    "href",
+    "/cart/",
+  );
+});
+
+it("restores body scrolling when Strict Mode unmounts an open dialog", async () => {
+  const user = userEvent.setup();
+  const originalOverflow = document.body.style.overflow;
+  document.body.style.overflow = "auto";
+  const { unmount } = render(
+    <StrictMode>
+      <MobileNavigation />
+    </StrictMode>,
+  );
+
+  try {
+    await user.click(screen.getByRole("button", { name: "Menu" }));
+    expect(document.body).toHaveStyle({ overflow: "hidden" });
+
+    unmount();
+    expect(document.body).toHaveStyle({ overflow: "auto" });
+  } finally {
+    unmount();
+    document.body.style.overflow = originalOverflow;
+  }
+});
+
+it("exposes customer service and legal footer navigation", () => {
+  const { container } = render(<SiteFooter />);
+  const customerService = screen.getByRole("navigation", {
+    name: "Customer service",
+  });
+  const legal = screen.getByRole("navigation", { name: "Legal" });
+
+  expect(
+    within(customerService).getByRole("link", { name: "Shipping & Delivery" }),
+  ).toHaveAttribute("href", "/policies/shipping/");
+  expect(
+    within(customerService).getByRole("link", { name: "Returns & Refunds" }),
+  ).toHaveAttribute("href", "/policies/returns/");
+  expect(
+    within(customerService).getByRole("link", { name: "Contact Us" }),
+  ).toHaveAttribute("href", "/contact/");
+  expect(
+    within(legal).getByRole("link", { name: "Policy Center" }),
+  ).toHaveAttribute("href", "/policies/");
+  expect(
+    within(legal).getByRole("link", { name: "Privacy Policy" }),
+  ).toHaveAttribute("href", "/policies/privacy/");
+  expect(
+    within(legal).getByRole("link", { name: "Your Privacy Choices" }),
+  ).toHaveAttribute("href", "/privacy-choices/");
+  expect(
+    within(legal).getByRole("link", { name: "Accessibility" }),
+  ).toHaveAttribute("href", "/policies/accessibility/");
+  expectEveryInternalRouteToUseNextLink(container);
+});
+
+it("wires the header, skip target and footer into the static root shell", () => {
+  const markup = renderToStaticMarkup(
+    <RootLayout>
+      <main>Page body</main>
+    </RootLayout>,
+  );
+  const shell = new DOMParser().parseFromString(markup, "text/html");
+  const skipLink = shell.querySelector<HTMLAnchorElement>(
+    'a[href="#main-content"]',
+  );
+  const mainContent = shell.querySelector<HTMLElement>("#main-content");
+
+  expect(skipLink?.textContent).toBe("Skip to main content");
+  expect(mainContent?.getAttribute("tabindex")).toBe("-1");
+  expect(mainContent?.textContent).toContain("Page body");
+  expect(shell.querySelector("header")).not.toBeNull();
+  expect(shell.querySelector("footer")).not.toBeNull();
+});
`
