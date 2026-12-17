"use client";

import Link from "next/link";
import { NavLinks } from "./NavLinks";
import { UserSessionControls } from "./UserSessionControls";

/** Fixed desktop sidebar navigation with active route highlighting. */
export function Sidebar() {
  return (
    <aside className="border-border bg-surface hidden md:fixed md:inset-y-0 md:left-0 md:flex md:w-64 md:flex-col md:border-r">
      <div className="border-border flex h-16 items-center border-b px-6">
        <Link
          href="/"
          className="text-h5 font-bold tracking-wider text-neutral-900"
        >
          COMPANY
        </Link>
      </div>

      <div className="flex flex-1 flex-col gap-2 px-4 py-6">
        <p className="text-overline px-3 text-neutral-400">Main Menu</p>
        <nav aria-label="Main Menu">
          <NavLinks />
        </nav>

        <div className="mt-auto">
          <UserSessionControls />
        </div>
      </div>
    </aside>
  );
}
