import type { Metadata } from "next";
import { AuthForm } from "@/src/components/auth/auth-form";
import { Container } from "@/src/components/ui/container";

export const metadata: Metadata = { title: "Create account", robots: { index: false, follow: false } };

export default function RegisterPage() {
  return (
    <main className="bg-[var(--warm-white)] py-16 md:py-24">
      <Container><AuthForm mode="register" /></Container>
    </main>
  );
}
