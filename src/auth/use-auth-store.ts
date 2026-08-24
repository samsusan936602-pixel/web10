"use client";

import { create } from "zustand";
import { createLocalAuthGateway } from "@/src/auth/local-auth-gateway";
import type { DemoSession } from "@/src/auth/session";
import { createBrowserStorage } from "@/src/lib/browser-storage";

function gateway() {
  return createLocalAuthGateway(
    createBrowserStorage(
      typeof window === "undefined" ? undefined : window.localStorage,
    ),
  );
}

interface AuthState {
  session: DemoSession | null;
  hydrated: boolean;
  load(): Promise<void>;
  register(email: string, password: string): Promise<DemoSession>;
  login(email: string, password: string): Promise<DemoSession>;
  logout(): Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  hydrated: false,
  async load() {
    set({ session: await gateway().session(), hydrated: true });
  },
  async register(email, password) {
    const session = await gateway().register(email, password);
    set({ session, hydrated: true });
    return session;
  },
  async login(email, password) {
    const session = await gateway().login(email, password);
    set({ session, hydrated: true });
    return session;
  },
  async logout() {
    await gateway().logout();
    set({ session: null, hydrated: true });
  },
}));
