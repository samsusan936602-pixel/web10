import type { ButtonHTMLAttributes } from "react";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  tone?: "primary" | "secondary" | "quiet";
};

export function Button({ tone = "primary", className = "", ...props }: ButtonProps) {
  const tones = {
    primary: "bg-[var(--ultraviolet)] text-white",
    secondary: "border border-current bg-transparent",
    quiet: "bg-transparent underline-offset-4 hover:underline",
  };

  return (
    <button
      className={
        "min-h-11 rounded-[10px] px-5 py-3 font-semibold " + tones[tone] + " " + className
      }
      {...props}
    />
  );
}
