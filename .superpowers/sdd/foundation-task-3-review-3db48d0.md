# Foundation Task 3 Review Package

Base: 24871846471a00e521c943d83d7b5815cd447436
Head: 3db48d058dd9aae59caf8b84f78c28a2869b0dae

## Commits
`	ext
3db48d0 feat: add accessible ui primitives
`

## Diff stat
`	ext
 src/components/ui/button.tsx         | 22 ++++++++++++++++++++
 src/components/ui/container.tsx      | 22 ++++++++++++++++++++
 src/components/ui/price.tsx          | 12 +++++++++++
 src/components/ui/status-message.tsx | 14 +++++++++++++
 tests/unit/ui-primitives.test.tsx    | 39 ++++++++++++++++++++++++++++++++++++
 5 files changed, 109 insertions(+)
`

## Diff
`diff
diff --git a/src/components/ui/button.tsx b/src/components/ui/button.tsx
new file mode 100644
index 0000000..c347ce4
--- /dev/null
+++ b/src/components/ui/button.tsx
@@ -0,0 +1,22 @@
+import type { ButtonHTMLAttributes } from "react";
+
+export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
+  tone?: "primary" | "secondary" | "quiet";
+};
+
+export function Button({ tone = "primary", className = "", ...props }: ButtonProps) {
+  const tones = {
+    primary: "bg-[var(--ultraviolet)] text-white",
+    secondary: "border border-current bg-transparent",
+    quiet: "bg-transparent underline-offset-4 hover:underline",
+  };
+
+  return (
+    <button
+      className={
+        "min-h-11 rounded-[10px] px-5 py-3 font-semibold " + tones[tone] + " " + className
+      }
+      {...props}
+    />
+  );
+}
diff --git a/src/components/ui/container.tsx b/src/components/ui/container.tsx
new file mode 100644
index 0000000..d9b3050
--- /dev/null
+++ b/src/components/ui/container.tsx
@@ -0,0 +1,22 @@
+import type { ComponentPropsWithoutRef, ElementType, ReactNode } from "react";
+
+export type ContainerProps<T extends ElementType = "div"> = {
+  as?: T;
+  children: ReactNode;
+  className?: string;
+} & Omit<ComponentPropsWithoutRef<T>, "as" | "children" | "className">;
+
+export function Container<T extends ElementType = "div">({
+  as,
+  children,
+  className = "",
+  ...props
+}: ContainerProps<T>) {
+  const Tag = as ?? "div";
+
+  return (
+    <Tag className={"container " + className} {...props}>
+      {children}
+    </Tag>
+  );
+}
diff --git a/src/components/ui/price.tsx b/src/components/ui/price.tsx
new file mode 100644
index 0000000..4088d48
--- /dev/null
+++ b/src/components/ui/price.tsx
@@ -0,0 +1,12 @@
+export interface PriceProps {
+  amount: number;
+  currency: "USD";
+}
+
+export function Price({ amount, currency }: PriceProps) {
+  return (
+    <span>
+      {new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount / 100)}
+    </span>
+  );
+}
diff --git a/src/components/ui/status-message.tsx b/src/components/ui/status-message.tsx
new file mode 100644
index 0000000..6b3a048
--- /dev/null
+++ b/src/components/ui/status-message.tsx
@@ -0,0 +1,14 @@
+import type { ReactNode } from "react";
+
+export interface StatusMessageProps {
+  children: ReactNode;
+  tone?: "info" | "success" | "warning" | "error";
+}
+
+export function StatusMessage({ children, tone = "info" }: StatusMessageProps) {
+  return (
+    <div role={tone === "error" ? "alert" : "status"} data-tone={tone}>
+      {children}
+    </div>
+  );
+}
diff --git a/tests/unit/ui-primitives.test.tsx b/tests/unit/ui-primitives.test.tsx
new file mode 100644
index 0000000..966861e
--- /dev/null
+++ b/tests/unit/ui-primitives.test.tsx
@@ -0,0 +1,39 @@
+import { render, screen } from "@testing-library/react";
+import { Button } from "@/src/components/ui/button";
+import { Container } from "@/src/components/ui/container";
+import { Price } from "@/src/components/ui/price";
+import { StatusMessage } from "@/src/components/ui/status-message";
+
+it("renders a real button and a USD price", () => {
+  render(
+    <>
+      <Button>Shop now</Button>
+      <Price amount={2499} currency="USD" />
+    </>,
+  );
+
+  expect(screen.getByRole("button", { name: "Shop now" })).toBeEnabled();
+  expect(screen.getByText("$24.99")).toBeVisible();
+});
+
+it("renders a container as the requested semantic element", () => {
+  render(
+    <Container as="section" aria-label="Archive" className="featured">
+      Protected collection
+    </Container>,
+  );
+
+  expect(screen.getByRole("region", { name: "Archive" })).toHaveClass("container", "featured");
+});
+
+it("announces non-error feedback as a status", () => {
+  render(<StatusMessage>Saved for this session</StatusMessage>);
+
+  expect(screen.getByRole("status")).toHaveAttribute("data-tone", "info");
+});
+
+it("announces error feedback as an alert", () => {
+  render(<StatusMessage tone="error">Enter a valid email address</StatusMessage>);
+
+  expect(screen.getByRole("alert")).toHaveAttribute("data-tone", "error");
+});
`
