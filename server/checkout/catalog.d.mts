export type CatalogItem = { variantId: string; name: string; unitAmount: number; maxQuantity: number };
export function loadCatalog(path: string): CatalogItem[];
export function resolveCheckoutLines(catalog: CatalogItem[], lines: { variantId: string; quantity: number }[]): (CatalogItem & { quantity: number })[];
