import type { ReactNode } from "react";
import { MobileNav } from "./MobileNav";
import { Sidebar } from "./Sidebar";

export interface DashboardShellProps {
  children: ReactNode;
}

/** Responsive dashboard shell combining fixed desktop sidebar, mobile drawer, and main landmark. */
export function DashboardShell({ children }: DashboardShellProps) {
  return (
    <div className="bg-background min-h-screen">
      <Sidebar />

      <div className="flex min-h-screen flex-col md:pl-64">
        <MobileNav />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
