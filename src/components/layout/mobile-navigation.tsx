"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/src/components/ui/button";

const mobileLinks = [
  ["All protection", "/collections/all/"],
  ["Categories", "/#categories"],
  ["Search", "/search/"],
  ["Protection guide", "/protection-guide/"],
  ["Sign in", "/login/"],
  ["Create account", "/register/"],
  ["Contact", "/contact/"],
  ["About", "/#about"],
] as const;

type CloseReason = "dismiss" | "navigation";

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(open);
  const closeReasonRef = useRef<CloseReason | null>(null);

  const closeNavigation = useCallback((reason: CloseReason) => {
    closeReasonRef.current = reason;
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        closeNavigation("dismiss");
        return;
      }

      if (event.key === "Tab") {
        const dialog = dialogRef.current;
        if (!dialog) return;

        const focusableElements = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
          ),
        );
        const firstElement = focusableElements.at(0);
        const lastElement = focusableElements.at(-1);
        if (!firstElement || !lastElement) {
          event.preventDefault();
          return;
        }

        const focusIsOutside = !dialog.contains(document.activeElement);
        if (
          event.shiftKey &&
          (document.activeElement === firstElement || focusIsOutside)
        ) {
          event.preventDefault();
          lastElement.focus();
        } else if (
          !event.shiftKey &&
          (document.activeElement === lastElement || focusIsOutside)
        ) {
          event.preventDefault();
          firstElement.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [closeNavigation, open]);

  useEffect(() => {
    if (wasOpenRef.current && !open) {
      const closeReason = closeReasonRef.current;
      closeReasonRef.current = null;

      if (closeReason === "dismiss") {
        const menuButton = menuButtonRef.current;
        if (menuButton?.isConnected) {
          menuButton.focus();
        }
      }
    }
    wasOpenRef.current = open;
  }, [open]);

  return (
    <div className="lg:hidden">
      <button
        ref={menuButtonRef}
        type="button"
        className="min-h-11 rounded-full bg-transparent px-3 py-3 text-sm font-bold underline-offset-4 hover:underline"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => {
          if (open) {
            closeNavigation("dismiss");
          } else {
            setOpen(true);
          }
        }}
      >
        Menu
      </button>
      {open ? (
        <div
          ref={dialogRef}
          id="mobile-menu"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation"
          className="fixed inset-0 z-50 bg-[var(--warm-white)] p-6 text-[var(--ink)]"
        >
          <Button
            tone="quiet"
            autoFocus
            onClick={() => closeNavigation("dismiss")}
          >
            Close menu
          </Button>
          <nav aria-label="Mobile" className="mt-12 grid gap-5 text-4xl leading-none tracking-[-0.04em]">
            {mobileLinks.map(([label, href]) => (
              <Link
                key={href}
                href={href}
                onClick={() => closeNavigation("navigation")}
              >
                {label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
