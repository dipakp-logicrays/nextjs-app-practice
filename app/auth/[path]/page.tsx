import { Suspense } from "react";
import {
  AuthPageContent,
  SUPPORTED_AUTH_PATHS,
} from "@/components/auth/AuthPageContent";

/** Pre-renders all supported authentication route segments under Next.js cacheComponents. */
export function generateStaticParams() {
  return SUPPORTED_AUTH_PATHS.map((path) => ({ path }));
}

export interface AuthPageProps {
  params: Promise<{ path: string }>;
}

/** Server Component page for `/auth/[path]` authentication flows. */
export default function AuthPage({ params }: AuthPageProps) {
  return (
    <main className="bg-background flex min-h-screen items-center justify-center px-4 py-12">
      <Suspense
        fallback={
          <div className="border-border bg-surface text-body-2 w-full max-w-md rounded-2xl border p-8 text-center text-neutral-500 shadow-sm">
            Loading...
          </div>
        }
      >
        <AuthPageContent params={params} />
      </Suspense>
    </main>
  );
}
