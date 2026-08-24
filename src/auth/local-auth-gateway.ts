import type { DemoSession } from "@/src/auth/session";
import type { AuthGateway } from "@/src/domain/contracts";
import type { BrowserStorage } from "@/src/lib/browser-storage";

const ACCOUNT_KEY = "vaulted:demo-account:v1";
const SESSION_KEY = "vaulted:demo-session:v1";

interface DemoAccount {
  email: string;
  displayName: string;
}

function normalizeEmail(email: string) {
  const normalized = email.trim().toLocaleLowerCase("en-US");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)) {
    throw new Error("Enter a valid email address.");
  }
  return normalized;
}

function validatePassword(password: string) {
  if (password.length < 10) {
    throw new Error("Use at least 10 characters.");
  }
  if (!/[a-z]/i.test(password) || !/\d/.test(password)) {
    throw new Error("Include at least one letter and one number.");
  }
}

function displayNameFor(email: string) {
  const localPart = email.split("@")[0].replace(/[._-]+/g, " ").trim();
  return localPart.replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export function createLocalAuthGateway(
  storage: BrowserStorage,
): AuthGateway<DemoSession> {
  function createSession(account: DemoAccount): DemoSession {
    const session = {
      ...account,
      createdAt: new Date().toISOString(),
    };
    storage.set(SESSION_KEY, session);
    return session;
  }

  return {
    async session() {
      return storage.get<DemoSession>(SESSION_KEY);
    },
    async register(email, password) {
      const normalized = normalizeEmail(email);
      validatePassword(password);
      const account = {
        email: normalized,
        displayName: displayNameFor(normalized),
      };
      storage.set(ACCOUNT_KEY, account);
      return createSession(account);
    },
    async login(email, password) {
      const normalized = normalizeEmail(email);
      validatePassword(password);
      const account = storage.get<DemoAccount>(ACCOUNT_KEY);
      if (!account || account.email !== normalized) {
        throw new Error("We could not find an account with that email.");
      }
      return createSession(account);
    },
    async logout() {
      storage.remove(SESSION_KEY);
    },
  };
}
