import { describe, expect, it } from "vitest";
import { createLocalAuthGateway } from "@/src/auth/local-auth-gateway";
import { createBrowserStorage, type BrowserStorage } from "@/src/lib/browser-storage";

function recordingStorage() {
  const values = new Map<string, unknown>();
  const base = createBrowserStorage();
  const storage: BrowserStorage = {
    get: base.get,
    set(key, value) {
      values.set(key, value);
      base.set(key, value);
    },
    remove(key) {
      values.delete(key);
      base.remove(key);
    },
    isPersistent: base.isPersistent,
  };
  return { storage, values };
}

describe("local demo auth gateway", () => {
  it("normalizes registration and never persists the password", async () => {
    const { storage, values } = recordingStorage();
    const gateway = createLocalAuthGateway(storage);
    const password = "Archive-Only-123";

    const session = await gateway.register("  Collector@Example.COM ", password);

    expect(session.email).toBe("collector@example.com");
    expect(JSON.stringify([...values])).not.toContain(password);
  });

  it("requires a locally registered email and supports logout", async () => {
    const gateway = createLocalAuthGateway(createBrowserStorage());

    await expect(
      gateway.login("missing@example.com", "Archive-Only-123"),
    ).rejects.toThrow(/could not find an account/i);

    await gateway.register("collector@example.com", "Archive-Only-123");
    expect(await gateway.login("COLLECTOR@example.com", "Archive-Only-123")).toMatchObject({
      email: "collector@example.com",
    });

    await gateway.logout();
    expect(await gateway.session()).toBeNull();
  });

  it("validates password shape without storing credentials", async () => {
    const gateway = createLocalAuthGateway(createBrowserStorage());
    await expect(gateway.register("collector@example.com", "short")).rejects.toThrow(
      /at least 10/i,
    );
  });
});
