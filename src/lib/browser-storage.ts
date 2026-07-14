export interface BrowserStorage {
  get<T>(key: string): T | null;
  set<T>(key: string, value: T): void;
  remove(key: string): void;
  isPersistent(): boolean;
}

export function createBrowserStorage(primary?: Storage): BrowserStorage {
  const memory = new Map<string, string>();
  let persistent = primary !== undefined;

  const readRaw = (key: string) => {
    if (!persistent || primary === undefined) {
      return memory.get(key) ?? null;
    }

    try {
      const value = primary.getItem(key);

      if (value === null) {
        memory.delete(key);
      } else {
        memory.set(key, value);
      }

      return value;
    } catch {
      persistent = false;
      return memory.get(key) ?? null;
    }
  };

  return {
    get<T>(key: string) {
      const value = readRaw(key);
      if (value === null) return null;

      try {
        return JSON.parse(value) as T;
      } catch {
        return null;
      }
    },
    set<T>(key: string, value: T) {
      const serialized = JSON.stringify(value);
      memory.set(key, serialized);

      if (!persistent) return;

      try {
        primary?.setItem(key, serialized);
      } catch {
        persistent = false;
      }
    },
    remove(key: string) {
      memory.delete(key);

      if (!persistent) return;

      try {
        primary?.removeItem(key);
      } catch {
        persistent = false;
      }
    },
    isPersistent() {
      return persistent;
    },
  };
}
