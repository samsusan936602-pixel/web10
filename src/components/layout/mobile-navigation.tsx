"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/src/components/ui/button";

const mobileLinks = [
  ["Shop", "/collections/all/"],
  ["Collections", "/collections/"],
  ["Protection Guide", "/guides/protection/"],
  ["Journal", "/journal/"],
  ["Account", "/account/"],
] as const;

export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const wasOpenRef = useRef(open);

  useEffect(() => {
    if (!open) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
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
  }, [open]);

  useEffect(() => {
    if (wasOpenRef.current && !open) {
      menuButtonRef.current?.focus();
    }
    wasOpenRef.current = open;
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        ref={menuButtonRef}
        type="button"
        className="min-h-11 rounded-[10px] bg-transparent px-3 py-3 font-semibold underline-offset-4 hover:underline"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen((current) => !current)}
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
          className="fixed inset-0 z-50 bg-[var(--obsidian)] p-6 text-[var(--warm-white)]"
        >
          <Button tone="quiet" autoFocus onClick={() => setOpen(false)}>
            Close menu
          </Button>
          <nav aria-label="Mobile" className="mt-12 grid gap-6 text-3xl">
            {mobileLinks.map(([label, href]) => (
              <a key={href} href={href} onClick={() => setOpen(false)}>
                {label}
              </a>
            ))}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
