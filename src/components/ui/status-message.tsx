import type { ReactNode } from "react";

export interface StatusMessageProps {
  children: ReactNode;
  tone?: "info" | "success" | "warning" | "error";
}

export function StatusMessage({ children, tone = "info" }: StatusMessageProps) {
  return (
    <div role={tone === "error" ? "alert" : "status"} data-tone={tone}>
      {children}
    </div>
  );
}
