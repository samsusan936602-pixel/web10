import { readFileSync } from "node:fs";

export function loadCatalog(path) {
  const parsed = JSON.parse(readFileSync(path, "utf8"));
  if (parsed.currency !== "usd" || !Array.isArray(parsed.items)) {
    throw new Error("Invalid checkout catalog");
  }
  return parsed.items;
}

export function resolveCheckoutLines(catalog, lines) {
  return lines.map(({ variantId, quantity }) => {
    const item = catalog.find((candidate) => candidate.variantId === variantId);
    if (!item) throw new Error(`Unknown variant: ${variantId}`);
    if (quantity > item.maxQuantity) throw new Error(`Quantity unavailable: ${variantId}`);
    return { ...item, quantity };
  });
}
