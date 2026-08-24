import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";

const outDir = join(process.cwd(), "out");
const required = [
  "index.html",
  "search/index.html",
  "cart/index.html",
  "login/index.html",
  "register/index.html",
  "account/index.html",
  "contact/index.html",
  "faq/index.html",
  "protection-guide/index.html",
  "policies/index.html",
  "policies/returns/index.html",
  "privacy-choices/index.html",
];

const missingRequired = required.filter(
  (relativePath) => !existsSync(join(outDir, relativePath)),
);
if (missingRequired.length > 0) {
  throw new Error(`Missing static routes:\n${missingRequired.join("\n")}`);
}

function htmlFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((name) => {
    const path = join(directory, name);
    return statSync(path).isDirectory()
      ? htmlFiles(path)
      : path.endsWith(".html")
        ? [path]
        : [];
  });
}

const brokenLinks: string[] = [];
for (const htmlFile of htmlFiles(outDir)) {
  const html = readFileSync(htmlFile, "utf8");
  const hrefs = [...html.matchAll(/\shref=["']([^"']+)["']/g)].map(
    (match) => match[1],
  );

  for (const rawHref of hrefs) {
    if (!rawHref.startsWith("/") || rawHref.startsWith("//")) continue;
    const pathname = rawHref.split(/[?#]/, 1)[0];
    if (pathname.startsWith("/_next/") || extname(pathname)) continue;
    const relativePath =
      pathname === "/"
        ? "index.html"
        : `${pathname.replace(/^\/|\/$/g, "")}/index.html`;
    if (!existsSync(join(outDir, relativePath))) {
      brokenLinks.push(`${htmlFile} -> ${rawHref}`);
    }
  }
}

if (brokenLinks.length > 0) {
  throw new Error(`Broken static links:\n${brokenLinks.join("\n")}`);
}

console.log(
  `Verified ${required.length} required routes and ${htmlFiles(outDir).length} HTML files`,
);
