import { Suspense } from "react";
import { notFound } from "next/navigation";
import {
  AuthViewClient,
  type AuthPath,
} from "@/components/auth/AuthViewClient";

const SUPPORTED_AUTH_PATHS: readonly AuthPath[] = [
  "sign-in",
  "sign-up",
  "forgot-password",
  "reset-password",
];

function isAuthPath(value: string): value is AuthPath {
  return (SUPPORTED_AUTH_PATHS as readonly string[]).includes(value);
}

/** Pre-renders all supported authentication route segments under Next.js cacheComponents. */
export function generateStaticParams() {
  return SUPPORTED_AUTH_PATHS.map((path) => ({ path }));
}

export interface AuthPageProps {
  params: Promise<{ path: string }>;
}

/** Server Component page for `/auth/[path]` authentication flows. */
export default async function AuthPage({ params }: AuthPageProps) {
  const { path } = await params;

  if (!isAuthPath(path)) {
    notFound();
  }

  return (
    <main className="bg-background flex min-h-screen items-center justify-center px-4 py-12">
      <Suspense
        fallback={
          <div className="border-border bg-surface text-body-2 w-full max-w-md rounded-2xl border p-8 text-center text-neutral-500 shadow-sm">
            Loading...
          </div>
        }
      >
        <AuthViewClient path={path} />
      </Suspense>
    </main>
  );
}
