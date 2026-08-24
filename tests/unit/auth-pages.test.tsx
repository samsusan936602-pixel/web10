import { render, screen } from "@testing-library/react";
import { AuthForm } from "@/src/components/auth/auth-form";

it("presents formal account registration", () => {
  render(<AuthForm mode="register" />);

  expect(screen.getByRole("heading", { name: "Create account" })).toBeVisible();
  expect(screen.getByLabelText("Email address")).toHaveAttribute("autocomplete", "email");
  expect(screen.getByLabelText("Password")).toHaveAttribute("autocomplete", "new-password");
  expect(screen.getByText(/manage saved details/i)).toBeVisible();
  expect(screen.getByRole("link", { name: /sign in instead/i })).toHaveAttribute(
    "href",
    "/login/",
  );
});

it("links sign-in to registration", () => {
  render(<AuthForm mode="login" />);

  expect(screen.getByRole("heading", { name: "Sign in" })).toBeVisible();
  expect(screen.getByRole("link", { name: /create an account/i })).toHaveAttribute(
    "href",
    "/register/",
  );
});
