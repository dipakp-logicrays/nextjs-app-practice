import { Suspense } from "react";
import Link from "next/link";
import { Activity, ArrowRight, Users } from "lucide-react";
import { UsersSummaryMetric } from "@/components/users/UsersSummaryMetric";

/** Root Dashboard overview page rendered inside the dashboard shell. */
export default function DashboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8">
      <div className="flex flex-col gap-1">
        <h1 className="text-h2 text-neutral-900">Dashboard</h1>
        <p className="text-body-2 text-neutral-500">
          Welcome to your workspace overview and quick navigation.
        </p>
      </div>

      <section aria-label="Navigation cards" className="grid gap-6 sm:grid-cols-2">
        <Link
          href="/users"
          className="border-border bg-surface group flex flex-col justify-between rounded-xl border p-6 shadow-xs transition-colors hover:border-primary-300 hover:bg-primary-50/30"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="bg-primary-50 text-primary-600 flex h-11 w-11 items-center justify-center rounded-lg">
              <Users className="h-5 w-5" aria-hidden="true" />
            </div>
            <ArrowRight
              className="h-5 w-5 text-neutral-400 transition-transform group-hover:translate-x-0.5 group-hover:text-primary-600"
              aria-hidden="true"
            />
          </div>

          <div className="mt-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-h5 text-neutral-900">Users</h2>
              <Suspense
                fallback={
                  <span className="bg-neutral-100 text-caption inline-flex items-center rounded-full px-2.5 py-1 font-medium text-neutral-500">
                    Loading users...
                  </span>
                }
              >
                <UsersSummaryMetric />
              </Suspense>
            </div>
            <p className="text-body-2 mt-1 text-neutral-500">
              Browse, search, and manage user directory records.
            </p>
          </div>
        </Link>

        <div className="border-border bg-surface flex flex-col justify-between rounded-xl border p-6 shadow-xs">
          <div className="flex items-start justify-between gap-4">
            <div className="bg-success-50 text-success-600 flex h-11 w-11 items-center justify-center rounded-lg">
              <Activity className="h-5 w-5" aria-hidden="true" />
            </div>
            <span className="bg-success-50 text-success-700 text-caption rounded-full px-2.5 py-1 font-medium">
              Operational
            </span>
          </div>

          <div className="mt-5">
            <h2 className="text-h5 text-neutral-900">System Health</h2>
            <p className="text-body-2 mt-1 text-neutral-500">
              Application layout and API health endpoint are ready.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
