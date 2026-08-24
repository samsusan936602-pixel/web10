import { mkdir, writeFile } from "node:fs/promises";

import { catalog } from "@/src/data/catalog";

const items = catalog
  .filter((product) => product.rightsStatus === "licensed-import")
  .flatMap((product) =>
    product.variants
      .filter((variant) => variant.availableQuantity > 0)
      .map((variant) => ({
        variantId: variant.id,
        name: `${product.title} — ${variant.title}`,
        unitAmount: variant.price.amount,
        maxQuantity: variant.availableQuantity,
      })),
  )
  .sort((left, right) => left.variantId.localeCompare(right.variantId));

async function main() {
  await mkdir("public", { recursive: true });
  await writeFile("public/checkout-catalog.json", JSON.stringify({ currency: "usd", items }) + "\n");
}

void main();
