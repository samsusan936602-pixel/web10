# Foundation Task 2 Review Package

Base: f845b69a6d4d9f396e834e4236dcba54db8b1bc4
Head: 24871846471a00e521c943d83d7b5815cd447436

## Commits
`	ext
2487184 feat: add obsidian archive design tokens
`

## Diff stat
`	ext
 app/globals.css                  | 38 ++++++++++++++++++++++++++++++++++++++
 src/design/tokens.ts             | 17 +++++++++++++++++
 tests/unit/design-tokens.test.ts | 16 ++++++++++++++++
 3 files changed, 71 insertions(+)
`

## Diff
`diff
diff --git a/app/globals.css b/app/globals.css
index 8b13789..2ce59af 100644
--- a/app/globals.css
+++ b/app/globals.css
@@ -1 +1,39 @@
+@import "tailwindcss";
 
+:root {
+  --obsidian: #0a0b0d;
+  --graphite: #15181d;
+  --warm-white: #f5f2ea;
+  --paper-white: #fbfaf6;
+  --ink: #16181c;
+  --ultraviolet: #7c5cff;
+  --icy-cyan: #78e8ff;
+  --focus: #7c5cff;
+  color-scheme: light dark;
+}
+
+* { box-sizing: border-box; }
+html { scroll-behavior: smooth; }
+body {
+  margin: 0;
+  background: var(--warm-white);
+  color: var(--ink);
+  font-family: "Manrope Variable", Inter, Arial, sans-serif;
+  text-rendering: optimizeLegibility;
+}
+h1, h2, .font-display { font-family: "Instrument Serif", Georgia, serif; }
+a { color: inherit; text-decoration: none; }
+button, input, select, textarea { font: inherit; }
+:focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }
+.container { width: min(100% - 32px, 1280px); margin-inline: auto; }
+.skip-link { position: fixed; left: 16px; top: -64px; z-index: 100; }
+.skip-link:focus { top: 16px; }
+
+@media (prefers-reduced-motion: reduce) {
+  *, *::before, *::after {
+    animation-duration: 0.01ms !important;
+    animation-iteration-count: 1 !important;
+    scroll-behavior: auto !important;
+    transition-duration: 0.01ms !important;
+  }
+}
diff --git a/src/design/tokens.ts b/src/design/tokens.ts
new file mode 100644
index 0000000..fec54c6
--- /dev/null
+++ b/src/design/tokens.ts
@@ -0,0 +1,17 @@
+export const designTokens = {
+  color: {
+    obsidian: "#0A0B0D",
+    graphite: "#15181D",
+    warmWhite: "#F5F2EA",
+    paperWhite: "#FBFAF6",
+    ink: "#16181C",
+    ultraviolet: "#7C5CFF",
+    icyCyan: "#78E8FF",
+    success: "#18794E",
+    warning: "#A15C00",
+    error: "#B42318",
+  },
+  radius: { control: 10, card: 12, panel: 16 },
+  content: { max: 1280, canvas: 1440 },
+  motion: { fast: 160, normal: 240, slow: 320 },
+} as const;
diff --git a/tests/unit/design-tokens.test.ts b/tests/unit/design-tokens.test.ts
new file mode 100644
index 0000000..ad1457e
--- /dev/null
+++ b/tests/unit/design-tokens.test.ts
@@ -0,0 +1,16 @@
+import { designTokens } from "@/src/design/tokens";
+
+it("locks the approved Obsidian Archive palette", () => {
+  expect(designTokens.color).toEqual({
+    obsidian: "#0A0B0D",
+    graphite: "#15181D",
+    warmWhite: "#F5F2EA",
+    paperWhite: "#FBFAF6",
+    ink: "#16181C",
+    ultraviolet: "#7C5CFF",
+    icyCyan: "#78E8FF",
+    success: "#18794E",
+    warning: "#A15C00",
+    error: "#B42318",
+  });
+});
`
