import { createBrowserStorage } from "@/src/lib/browser-storage";

class ControlledStorage implements Storage {
  private readonly values = new Map<string, string>();
  failGet = false;
  failSet = false;
  failRemove = false;

  get length() {
    return this.values.size;
  }

  clear() {
    this.values.clear();
  }

  getItem(key: string) {
    if (this.failGet) throw new Error("blocked get");
    return this.values.get(key) ?? null;
  }

  key(index: number) {
    return [...this.values.keys()][index] ?? null;
  }

  removeItem(key: string) {
    if (this.failRemove) throw new Error("blocked remove");
    this.values.delete(key);
  }

  setItem(key: string, value: string) {
    if (this.failSet) throw new Error("blocked set");
    this.values.set(key, value);
  }
}

it("falls back to memory when localStorage throws", () => {
  const broken = {
    getItem: () => {
      throw new Error("blocked");
    },
    setItem: () => {
      throw new Error("blocked");
    },
    removeItem: () => {},
  } as unknown as Storage;
  const storage = createBrowserStorage(broken);
  storage.set("cart", { lines: 1 });
  expect(storage.get("cart")).toEqual({ lines: 1 });
  expect(storage.isPersistent()).toBe(false);
});

it("uses deterministic memory storage when no primary is available", () => {
  const storage = createBrowserStorage();

  expect(storage.isPersistent()).toBe(false);
  expect(storage.get("cart")).toBeNull();

  storage.set("cart", { lines: 2 });
  expect(storage.get("cart")).toEqual({ lines: 2 });

  storage.remove("cart");
  expect(storage.get("cart")).toBeNull();
});

it("reports persistent mode while primary operations succeed", () => {
  const primary = new ControlledStorage();
  const storage = createBrowserStorage(primary);

  storage.set("cart", { lines: 3 });
  expect(storage.get("cart")).toEqual({ lines: 3 });
  expect(storage.isPersistent()).toBe(true);

  storage.remove("cart");
  expect(storage.get("cart")).toBeNull();
  expect(storage.isPersistent()).toBe(true);
});

it("stays in memory mode after a primary get failure", () => {
  const primary = new ControlledStorage();
  const storage = createBrowserStorage(primary);
  storage.set("cart", { lines: 4 });

  primary.failGet = true;
  expect(storage.get("cart")).toEqual({ lines: 4 });
  expect(storage.isPersistent()).toBe(false);

  primary.failGet = false;
  primary.setItem("cart", JSON.stringify({ lines: 99 }));
  expect(storage.get("cart")).toEqual({ lines: 4 });
});

it("keeps the current memory value when a primary set fails", () => {
  const primary = new ControlledStorage();
  primary.setItem("cart", JSON.stringify({ lines: 1 }));
  const storage = createBrowserStorage(primary);

  primary.failSet = true;
  storage.set("cart", { lines: 5 });

  expect(storage.get("cart")).toEqual({ lines: 5 });
  expect(storage.isPersistent()).toBe(false);
});

it("does not resurrect a primary value when remove fails", () => {
  const primary = new ControlledStorage();
  const storage = createBrowserStorage(primary);
  storage.set("cart", { lines: 6 });

  primary.failRemove = true;
  storage.remove("cart");

  expect(storage.get("cart")).toBeNull();
  expect(storage.isPersistent()).toBe(false);
});

it("returns null for corrupt JSON without disabling a working primary", () => {
  const primary = new ControlledStorage();
  primary.setItem("cart", "{not-json");
  const storage = createBrowserStorage(primary);

  expect(storage.get("cart")).toBeNull();
  expect(storage.isPersistent()).toBe(true);
});

it("retains the last successful primary read when a later get fails", () => {
  const primary = new ControlledStorage();
  primary.setItem("cart", JSON.stringify({ lines: 7 }));
  const storage = createBrowserStorage(primary);

  expect(storage.get("cart")).toEqual({ lines: 7 });

  primary.failGet = true;
  expect(storage.get("cart")).toEqual({ lines: 7 });
  expect(storage.isPersistent()).toBe(false);
});

it("honors a successful primary miss instead of stale memory", () => {
  const primary = new ControlledStorage();
  const storage = createBrowserStorage(primary);
  storage.set("cart", { lines: 8 });
  primary.removeItem("cart");

  expect(storage.get("cart")).toBeNull();
  expect(storage.isPersistent()).toBe(true);
});
