import type { ReactNode } from "react";
import { DashboardShell } from "@/components/layout/DashboardShell";

/** Shared layout for all dashboard routes using the responsive sidebar shell. */
export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  return <DashboardShell>{children}</DashboardShell>;
}
