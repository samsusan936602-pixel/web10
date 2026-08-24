import type { Metadata } from "next";
import { AuthForm } from "@/src/components/auth/auth-form";
import { Container } from "@/src/components/ui/container";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

export default function LoginPage() {
  return (
    <main className="bg-[var(--warm-white)] py-16 md:py-24">
      <Container><AuthForm mode="login" /></Container>
    </main>
  );
}
