# Foundation Task 5 Review Package

Base: 0047ec9abd2defe014c1408aa642fee7a1667e44
Head: b977debc06877dfff7e3891de554162d6affedac

## Commits
`	ext
b977deb feat: define storefront adapter contracts
`

## Diff stat
`	ext
 src/domain/contracts.ts            |  43 +++++++++++
 src/lib/browser-storage.ts         |  71 ++++++++++++++++++
 tests/unit/browser-storage.test.ts | 146 +++++++++++++++++++++++++++++++++++++
 3 files changed, 260 insertions(+)
`

## Diff
`diff
diff --git a/src/domain/contracts.ts b/src/domain/contracts.ts
new file mode 100644
index 0000000..db0888d
--- /dev/null
+++ b/src/domain/contracts.ts
@@ -0,0 +1,43 @@
+export type Money = { amount: number; currency: "USD" };
+export type CatalogQuery = {
+  category?: string;
+  search?: string;
+  filters?: Record<string, string[]>;
+  sort?: string;
+};
+export type CatalogResult<TProduct = unknown> = {
+  products: TProduct[];
+  total: number;
+};
+
+export interface CatalogRepository<TProduct = unknown> {
+  list(query: CatalogQuery): Promise<CatalogResult<TProduct>>;
+  getByHandle(handle: string): Promise<TProduct | null>;
+  getFeatured(limit: number): Promise<TProduct[]>;
+}
+
+export interface CartGateway<TCart = unknown> {
+  read(): Promise<TCart>;
+  add(variantId: string, quantity: number): Promise<TCart>;
+  update(lineId: string, quantity: number): Promise<TCart>;
+  remove(lineId: string): Promise<TCart>;
+  clear(): Promise<TCart>;
+}
+
+export interface AuthGateway<TSession = unknown> {
+  session(): Promise<TSession | null>;
+  register(email: string, password: string): Promise<TSession>;
+  login(email: string, password: string): Promise<TSession>;
+  logout(): Promise<void>;
+}
+
+export interface CheckoutGateway<TDraft = unknown, TReceipt = unknown> {
+  save(draft: TDraft): Promise<TDraft>;
+  submitDemo(draft: TDraft): Promise<TReceipt>;
+}
+
+export interface ConsentGateway<TConsent = unknown> {
+  read(): Promise<TConsent>;
+  save(consent: TConsent): Promise<TConsent>;
+  globalPrivacyControl(): boolean;
+}
diff --git a/src/lib/browser-storage.ts b/src/lib/browser-storage.ts
new file mode 100644
index 0000000..484673e
--- /dev/null
+++ b/src/lib/browser-storage.ts
@@ -0,0 +1,71 @@
+export interface BrowserStorage {
+  get<T>(key: string): T | null;
+  set<T>(key: string, value: T): void;
+  remove(key: string): void;
+  isPersistent(): boolean;
+}
+
+export function createBrowserStorage(primary?: Storage): BrowserStorage {
+  const memory = new Map<string, string>();
+  let persistent = primary !== undefined;
+
+  const readRaw = (key: string) => {
+    if (!persistent || primary === undefined) {
+      return memory.get(key) ?? null;
+    }
+
+    try {
+      const value = primary.getItem(key);
+
+      if (value === null) {
+        memory.delete(key);
+      } else {
+        memory.set(key, value);
+      }
+
+      return value;
+    } catch {
+      persistent = false;
+      return memory.get(key) ?? null;
+    }
+  };
+
+  return {
+    get<T>(key: string) {
+      const value = readRaw(key);
+      if (value === null) return null;
+
+      try {
+        return JSON.parse(value) as T;
+      } catch {
+        return null;
+      }
+    },
+    set<T>(key: string, value: T) {
+      const serialized = JSON.stringify(value);
+      memory.set(key, serialized);
+
+      if (!persistent) return;
+
+      try {
+        primary?.setItem(key, serialized);
+      } catch {
+        persistent = false;
+      }
+    },
+    remove(key: string) {
+      memory.delete(key);
+
+      if (!persistent) return;
+
+      try {
+        primary?.removeItem(key);
+      } catch {
+        persistent = false;
+      }
+    },
+    isPersistent() {
+      return persistent;
+    },
+  };
+}
diff --git a/tests/unit/browser-storage.test.ts b/tests/unit/browser-storage.test.ts
new file mode 100644
index 0000000..da1bc06
--- /dev/null
+++ b/tests/unit/browser-storage.test.ts
@@ -0,0 +1,146 @@
+import { createBrowserStorage } from "@/src/lib/browser-storage";
+
+class ControlledStorage implements Storage {
+  private readonly values = new Map<string, string>();
+  failGet = false;
+  failSet = false;
+  failRemove = false;
+
+  get length() {
+    return this.values.size;
+  }
+
+  clear() {
+    this.values.clear();
+  }
+
+  getItem(key: string) {
+    if (this.failGet) throw new Error("blocked get");
+    return this.values.get(key) ?? null;
+  }
+
+  key(index: number) {
+    return [...this.values.keys()][index] ?? null;
+  }
+
+  removeItem(key: string) {
+    if (this.failRemove) throw new Error("blocked remove");
+    this.values.delete(key);
+  }
+
+  setItem(key: string, value: string) {
+    if (this.failSet) throw new Error("blocked set");
+    this.values.set(key, value);
+  }
+}
+
+it("falls back to memory when localStorage throws", () => {
+  const broken = {
+    getItem: () => {
+      throw new Error("blocked");
+    },
+    setItem: () => {
+      throw new Error("blocked");
+    },
+    removeItem: () => {},
+  } as unknown as Storage;
+  const storage = createBrowserStorage(broken);
+  storage.set("cart", { lines: 1 });
+  expect(storage.get("cart")).toEqual({ lines: 1 });
+  expect(storage.isPersistent()).toBe(false);
+});
+
+it("uses deterministic memory storage when no primary is available", () => {
+  const storage = createBrowserStorage();
+
+  expect(storage.isPersistent()).toBe(false);
+  expect(storage.get("cart")).toBeNull();
+
+  storage.set("cart", { lines: 2 });
+  expect(storage.get("cart")).toEqual({ lines: 2 });
+
+  storage.remove("cart");
+  expect(storage.get("cart")).toBeNull();
+});
+
+it("reports persistent mode while primary operations succeed", () => {
+  const primary = new ControlledStorage();
+  const storage = createBrowserStorage(primary);
+
+  storage.set("cart", { lines: 3 });
+  expect(storage.get("cart")).toEqual({ lines: 3 });
+  expect(storage.isPersistent()).toBe(true);
+
+  storage.remove("cart");
+  expect(storage.get("cart")).toBeNull();
+  expect(storage.isPersistent()).toBe(true);
+});
+
+it("stays in memory mode after a primary get failure", () => {
+  const primary = new ControlledStorage();
+  const storage = createBrowserStorage(primary);
+  storage.set("cart", { lines: 4 });
+
+  primary.failGet = true;
+  expect(storage.get("cart")).toEqual({ lines: 4 });
+  expect(storage.isPersistent()).toBe(false);
+
+  primary.failGet = false;
+  primary.setItem("cart", JSON.stringify({ lines: 99 }));
+  expect(storage.get("cart")).toEqual({ lines: 4 });
+});
+
+it("keeps the current memory value when a primary set fails", () => {
+  const primary = new ControlledStorage();
+  primary.setItem("cart", JSON.stringify({ lines: 1 }));
+  const storage = createBrowserStorage(primary);
+
+  primary.failSet = true;
+  storage.set("cart", { lines: 5 });
+
+  expect(storage.get("cart")).toEqual({ lines: 5 });
+  expect(storage.isPersistent()).toBe(false);
+});
+
+it("does not resurrect a primary value when remove fails", () => {
+  const primary = new ControlledStorage();
+  const storage = createBrowserStorage(primary);
+  storage.set("cart", { lines: 6 });
+
+  primary.failRemove = true;
+  storage.remove("cart");
+
+  expect(storage.get("cart")).toBeNull();
+  expect(storage.isPersistent()).toBe(false);
+});
+
+it("returns null for corrupt JSON without disabling a working primary", () => {
+  const primary = new ControlledStorage();
+  primary.setItem("cart", "{not-json");
+  const storage = createBrowserStorage(primary);
+
+  expect(storage.get("cart")).toBeNull();
+  expect(storage.isPersistent()).toBe(true);
+});
+
+it("retains the last successful primary read when a later get fails", () => {
+  const primary = new ControlledStorage();
+  primary.setItem("cart", JSON.stringify({ lines: 7 }));
+  const storage = createBrowserStorage(primary);
+
+  expect(storage.get("cart")).toEqual({ lines: 7 });
+
+  primary.failGet = true;
+  expect(storage.get("cart")).toEqual({ lines: 7 });
+  expect(storage.isPersistent()).toBe(false);
+});
+
+it("honors a successful primary miss instead of stale memory", () => {
+  const primary = new ControlledStorage();
+  const storage = createBrowserStorage(primary);
+  storage.set("cart", { lines: 8 });
+  primary.removeItem("cart");
+
+  expect(storage.get("cart")).toBeNull();
+  expect(storage.isPersistent()).toBe(true);
+});
`
