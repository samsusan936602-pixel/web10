import { describe, expect, it } from "vitest";
import { createLocalCartGateway } from "@/src/cart/local-cart-gateway";
import { catalog } from "@/src/data/catalog";
import { createBrowserStorage } from "@/src/lib/browser-storage";

describe("local cart gateway", () => {
  it("adds, updates and removes a published product variant", async () => {
    const gateway = createLocalCartGateway(createBrowserStorage(), catalog);
    const product = catalog.find(
      (entry) => entry.variants[0].inventoryStatus === "in-stock",
    )!;
    const variant = product.variants[0];

    const added = await gateway.add(variant.id, 1);
    expect(added.lines).toHaveLength(1);
    expect(added.lines[0]).toMatchObject({
      variantId: variant.id,
      quantity: 1,
      product: { id: product.id },
    });

    const updated = await gateway.update(added.lines[0].id, 2);
    expect(updated.totalQuantity).toBe(2);
    expect(updated.subtotal.amount).toBe(variant.price.amount * 2);

    const removed = await gateway.remove(added.lines[0].id);
    expect(removed.lines).toEqual([]);
  });

  it("clamps quantity to published availability", async () => {
    const gateway = createLocalCartGateway(createBrowserStorage(), catalog);
    const product = catalog.find(
      (entry) => entry.variants[0].inventoryStatus !== "out-of-stock",
    )!;
    const variant = product.variants[0];

    const cart = await gateway.add(variant.id, variant.availableQuantity + 50);

    expect(cart.lines[0].quantity).toBe(variant.availableQuantity);
  });

  it("rejects unknown and unavailable variants", async () => {
    const gateway = createLocalCartGateway(createBrowserStorage(), catalog);
    await expect(gateway.add("missing-variant", 1)).rejects.toThrow(
      /published variant/i,
    );

    const unavailable = catalog.find(
      (entry) => entry.variants[0].inventoryStatus === "out-of-stock",
    );
    if (unavailable) {
      await expect(gateway.add(unavailable.variants[0].id, 1)).rejects.toThrow(
        /unavailable/i,
      );
    }
  });
});
