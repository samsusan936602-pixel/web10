"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useAuthStore } from "@/src/auth/use-auth-store";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const login = useAuthStore((state) => state.login);
  const register = useAuthStore((state) => state.register);
  const isRegister = mode === "register";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    const formData = new FormData(event.currentTarget);
    try {
      const email = String(formData.get("email") ?? "");
      const password = String(formData.get("password") ?? "");
      if (isRegister) await register(email, password);
      else await login(email, password);
      window.location.assign("/account/");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Try again.");
      setPending(false);
    }
  }

  return (
    <div className="w-full max-w-lg">
      <p className="text-xs font-bold tracking-[0.14em] text-[var(--ultraviolet)] uppercase">
        Customer account
      </p>
      <h1 className="mt-4 text-6xl tracking-[-0.045em] md:text-7xl">
        {isRegister ? "Create account" : "Sign in"}
      </h1>
      <p className="mt-5 leading-7 text-[var(--graphite)]">
        {isRegister
          ? "Create an account to manage saved details and review your activity."
          : "Sign in to access your VAULTED account."}
      </p>
      <form onSubmit={submit} className="mt-8 grid gap-5" noValidate>
        <div>
          <label htmlFor={`${mode}-email`} className="text-sm font-bold">Email address</label>
          <input
            id={`${mode}-email`}
            name="email"
            type="email"
            required
            autoComplete="email"
            className="mt-2 min-h-12 w-full rounded-xl border border-[var(--archive-line)] bg-white px-4"
          />
        </div>
        <div>
          <label htmlFor={`${mode}-password`} className="text-sm font-bold">Password</label>
          <input
            id={`${mode}-password`}
            name="password"
            type="password"
            required
            minLength={10}
            autoComplete={isRegister ? "new-password" : "current-password"}
            aria-describedby={`${mode}-password-help`}
            className="mt-2 min-h-12 w-full rounded-xl border border-[var(--archive-line)] bg-white px-4"
          />
          <p id={`${mode}-password-help`} className="mt-2 text-xs text-[var(--graphite)]">
            Use at least 10 characters with a letter and number.
          </p>
        </div>
        {error ? (
          <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-bold text-[var(--error)]">{error}</p>
        ) : null}
        <button
          type="submit"
          disabled={pending}
          className="min-h-12 rounded-full bg-[var(--ultraviolet)] px-6 font-bold text-white disabled:opacity-60"
        >
          {pending ? "Working…" : isRegister ? "Create account" : "Sign in"}
        </button>
      </form>
      <p className="mt-6 text-sm text-[var(--graphite)]">
        {isRegister ? (
          <Link href="/login/" className="font-bold text-[var(--ink)] underline underline-offset-4">
            Sign in instead
          </Link>
        ) : (
          <Link href="/register/" className="font-bold text-[var(--ink)] underline underline-offset-4">
            Create an account
          </Link>
        )}
      </p>
      <p className="mt-8 border-t border-[var(--archive-line)] pt-5 text-xs leading-5 text-[var(--graphite)]">
        Review the Privacy Policy for information about account data and security.
      </p>
    </div>
  );
}
