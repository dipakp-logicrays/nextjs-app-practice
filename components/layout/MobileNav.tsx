"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { NavLinks } from "./NavLinks";
import { UserSessionControls } from "./UserSessionControls";

/** Mobile top header bar and slide-out navigation drawer. */
export function MobileNav() {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className="md:hidden">
      <header className="border-border bg-surface flex h-16 items-center justify-between border-b px-4">
        <Link
          href="/"
          className="text-h5 font-bold tracking-wider text-neutral-900"
        >
          COMPANY
        </Link>

        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          aria-controls="mobile-nav-drawer"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
          className="rounded-lg p-2 text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
        >
          {isOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </header>

      {isOpen ? (
        <div className="fixed inset-0 z-40 flex">
          <div
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-neutral-900/50"
          />

          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile Navigation"
            className="border-border bg-surface relative z-50 flex w-64 max-w-[80vw] flex-col border-r p-4 shadow-xl"
          >
            <div className="mb-4 flex items-center justify-between px-2">
              <span className="text-overline text-neutral-400">Main Menu</span>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close drawer"
                className="rounded-lg p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <NavLinks onNavigate={() => setIsOpen(false)} />

            <div className="mt-auto">
              <UserSessionControls onNavigate={() => setIsOpen(false)} />
            </div>
          </nav>
        </div>
      ) : null}
    </div>
  );
}
