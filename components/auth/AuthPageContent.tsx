import { notFound } from "next/navigation";
import {
  AuthViewClient,
  type AuthPath,
} from "@/components/auth/AuthViewClient";

export const SUPPORTED_AUTH_PATHS: readonly AuthPath[] = [
  "sign-in",
  "sign-up",
  "forgot-password",
  "reset-password",
];

function isAuthPath(value: string): value is AuthPath {
  return (SUPPORTED_AUTH_PATHS as readonly string[]).includes(value);
}

export interface AuthPageContentProps {
  params: Promise<{ path: string }>;
}

/** Async Server Component resolving dynamic route params inside Suspense. */
export async function AuthPageContent({ params }: AuthPageContentProps) {
  const { path } = await params;

  if (!isAuthPath(path)) {
    notFound();
  }

  return <AuthViewClient path={path} />;
}
