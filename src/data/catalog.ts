import { catalogSchema } from "@/src/catalog/product-schema";

import rawCatalog from "./catalog.generated.json";

export const catalog = catalogSchema.parse(rawCatalog);
