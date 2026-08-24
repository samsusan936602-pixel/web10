import type { Product } from "@/src/catalog/product-schema";
import type { Cart, CartLine } from "@/src/cart/cart";
import { EMPTY_CART } from "@/src/cart/cart";
import type { CartGateway } from "@/src/domain/contracts";
import type { BrowserStorage } from "@/src/lib/browser-storage";

const CART_KEY = "vaulted:cart:v1";

interface StoredLine {
  variantId: string;
  quantity: number;
}

function lineId(variantId: string) {
  return `line:${variantId}`;
}

export function createLocalCartGateway(
  storage: BrowserStorage,
  sourceProducts: readonly Product[],
): CartGateway<Cart> {
  const products = sourceProducts.filter(
    (product) => product.rightsStatus === "licensed-import",
  );

  function findVariant(variantId: string) {
    for (const product of products) {
      const variant = product.variants.find((entry) => entry.id === variantId);
      if (variant) return { product, variant };
    }
    return null;
  }

  function hydrate(storedLines: readonly StoredLine[]): Cart {
    const lines = storedLines.flatMap<CartLine>((stored) => {
      const match = findVariant(stored.variantId);
      if (!match || match.variant.availableQuantity === 0) return [];
      const quantity = Math.max(
        1,
        Math.min(Math.trunc(stored.quantity), match.variant.availableQuantity),
      );
      return [
        {
          id: lineId(stored.variantId),
          variantId: stored.variantId,
          quantity,
          ...match,
        },
      ];
    });

    return {
      lines,
      subtotal: {
        amount: lines.reduce(
          (sum, line) => sum + line.variant.price.amount * line.quantity,
          0,
        ),
        currency: "USD",
      },
      totalQuantity: lines.reduce((sum, line) => sum + line.quantity, 0),
    };
  }

  function readStored() {
    return storage.get<StoredLine[]>(CART_KEY) ?? [];
  }

  function save(lines: readonly StoredLine[]) {
    if (lines.length === 0) storage.remove(CART_KEY);
    else storage.set(CART_KEY, lines);
    return hydrate(lines);
  }

  return {
    async read() {
      return hydrate(readStored());
    },
    async add(variantId, requestedQuantity) {
      const match = findVariant(variantId);
      if (!match) throw new Error("Choose a published variant.");
      if (match.variant.availableQuantity === 0) {
        throw new Error("This variant is currently unavailable.");
      }

      const lines = readStored();
      const existing = lines.find((line) => line.variantId === variantId);
      const nextQuantity = Math.max(
        1,
        Math.min(
          (existing?.quantity ?? 0) + Math.max(1, Math.trunc(requestedQuantity)),
          match.variant.availableQuantity,
        ),
      );
      const next = existing
        ? lines.map((line) =>
            line.variantId === variantId
              ? { ...line, quantity: nextQuantity }
              : line,
          )
        : [...lines, { variantId, quantity: nextQuantity }];
      return save(next);
    },
    async update(id, requestedQuantity) {
      const variantId = id.replace(/^line:/, "");
      const match = findVariant(variantId);
      if (!match) throw new Error("Choose a published variant.");
      if (requestedQuantity <= 0) {
        return save(readStored().filter((line) => line.variantId !== variantId));
      }
      const quantity = Math.min(
        Math.max(1, Math.trunc(requestedQuantity)),
        match.variant.availableQuantity,
      );
      return save(
        readStored().map((line) =>
          line.variantId === variantId ? { ...line, quantity } : line,
        ),
      );
    },
    async remove(id) {
      const variantId = id.replace(/^line:/, "");
      return save(readStored().filter((line) => line.variantId !== variantId));
    },
    async clear() {
      storage.remove(CART_KEY);
      return EMPTY_CART;
    },
  };
}
