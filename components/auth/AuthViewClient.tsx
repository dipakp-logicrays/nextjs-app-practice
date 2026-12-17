"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button, Input } from "@/components/ui";
import { authClient } from "@/lib/auth/client";

export type AuthPath =
  | "sign-in"
  | "sign-up"
  | "forgot-password"
  | "reset-password";

/**
 * Sanitizes a post-authentication redirect target so only same-origin relative
 * paths starting with a single `/` are permitted.
 */
export function sanitizeRedirectTo(target: string | null | undefined): string {
  if (!target || typeof target !== "string") {
    return "/";
  }

  const trimmed = target.trim();
  if (
    !trimmed ||
    !trimmed.startsWith("/") ||
    trimmed.startsWith("//") ||
    trimmed.includes("\\") ||
    /[\x00-\x1f\x7f]/.test(trimmed)
  ) {
    return "/";
  }

  const pathPart = trimmed.split(/[?#]/)[0] ?? "";
  if (pathPart.split("/").includes("..")) {
    return "/";
  }

  try {
    const parsed = new URL(trimmed, "http://localhost");
    if (
      parsed.origin !== "http://localhost" ||
      !parsed.pathname.startsWith("/") ||
      parsed.pathname.startsWith("//")
    ) {
      return "/";
    }
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return "/";
  }
}

interface ViewCopy {
  title: string;
  subtitle: string;
  submitLabel: string;
}

const VIEW_COPY: Record<AuthPath, ViewCopy> = {
  "sign-in": {
    title: "Sign in",
    subtitle: "Sign in to access your dashboard.",
    submitLabel: "Sign in",
  },
  "sign-up": {
    title: "Create account",
    subtitle: "Create an account to access the dashboard.",
    submitLabel: "Create account",
  },
  "forgot-password": {
    title: "Forgot password",
    subtitle: "Enter your email to receive a password reset link.",
    submitLabel: "Send reset link",
  },
  "reset-password": {
    title: "Reset password",
    subtitle: "Choose a new password for your account.",
    submitLabel: "Reset password",
  },
};

export interface AuthViewClientProps {
  path: AuthPath;
}

/** Interactive authentication views for sign-in, sign-up, forgot-password, and reset-password. */
export function AuthViewClient({ path }: AuthViewClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const redirectTo = sanitizeRedirectTo(searchParams.get("redirectTo"));
  const resetToken = searchParams.get("token")?.trim() ?? "";

  async function submitAuthAction(
    event: FormEvent<HTMLFormElement>,
    action: () => Promise<{ error?: { message?: string } | null }>,
    fallbackMessage: string,
    onSuccess: () => void,
  ) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);
    setIsSubmitting(true);

    try {
      const result = await action();

      if (result.error) {
        setErrorMessage(result.error.message || fallbackMessage);
        return;
      }

      onSuccess();
    } catch (error) {
      setErrorMessage(
        error instanceof Error ? error.message : fallbackMessage,
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (path === "sign-up") {
      return submitAuthAction(
        event,
        () =>
          authClient.signUp.email({
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        "Unable to create account. Please try again.",
        () => {
          router.push(redirectTo);
          router.refresh();
        },
      );
    }

    if (path === "forgot-password") {
      const resetRedirectTo =
        typeof window !== "undefined"
          ? `${window.location.origin}/auth/reset-password`
          : "/auth/reset-password";

      return submitAuthAction(
        event,
        () =>
          authClient.requestPasswordReset({
            email: email.trim(),
            redirectTo: resetRedirectTo,
          }),
        "Unable to send password reset email. Please try again.",
        () => {
          setSuccessMessage(
            "If an account exists for that email, we sent a password reset link.",
          );
        },
      );
    }

    if (path === "reset-password") {
      if (!resetToken) {
        event.preventDefault();
        setErrorMessage("Missing or invalid password reset token.");
        return;
      }

      return submitAuthAction(
        event,
        () =>
          authClient.resetPassword({
            newPassword,
            token: resetToken,
          }),
        "Unable to reset password. Please try again.",
        () => {
          setSuccessMessage("Your password has been reset. You can now sign in.");
        },
      );
    }

    return submitAuthAction(
      event,
      () =>
        authClient.signIn.email({
          email: email.trim(),
          password,
        }),
      "Invalid email or password. Please try again.",
      () => {
        router.push(redirectTo);
        router.refresh();
      },
    );
  }

  const copy = VIEW_COPY[path];

  return (
    <div className="border-border bg-surface w-full max-w-md rounded-2xl border p-6 shadow-sm sm:p-8">
      <div className="mb-6">
        <h1 className="text-h3 text-neutral-900">{copy.title}</h1>
        <p className="text-body-2 mt-1 text-neutral-500">{copy.subtitle}</p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="border-danger-200 bg-danger-50 text-danger-700 text-body-2 mb-4 rounded-lg border px-4 py-3"
        >
          {errorMessage}
        </div>
      ) : null}

      {successMessage ? (
        <div
          role="status"
          className="border-success-200 bg-success-50 text-success-700 text-body-2 mb-4 rounded-lg border px-4 py-3"
        >
          {successMessage}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        {path === "sign-up" ? (
          <Input
            label="Name"
            type="text"
            name="name"
            autoComplete="name"
            required
            value={name}
            onChange={(event) => setName(event.target.value)}
            disabled={isSubmitting}
            placeholder="Jane Doe"
          />
        ) : null}

        {path !== "reset-password" ? (
          <Input
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={isSubmitting}
            placeholder="you@example.com"
          />
        ) : null}

        {path === "sign-in" || path === "sign-up" ? (
          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete={
              path === "sign-up" ? "new-password" : "current-password"
            }
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={isSubmitting}
            placeholder="••••••••"
          />
        ) : null}

        {path === "reset-password" ? (
          <Input
            label="New password"
            type="password"
            name="newPassword"
            autoComplete="new-password"
            required
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            disabled={isSubmitting}
            placeholder="••••••••"
          />
        ) : null}

        {path === "sign-in" ? (
          <div className="flex items-center justify-end">
            <Link
              href="/auth/forgot-password"
              className="text-body-2 text-primary-600 hover:text-primary-700 font-medium"
            >
              Forgot password?
            </Link>
          </div>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          isLoading={isSubmitting}
          disabled={isSubmitting}
          className="w-full"
        >
          {copy.submitLabel}
        </Button>
      </form>

      <p className="text-body-2 mt-6 text-center text-neutral-500">
        {path === "sign-in" ? (
          <>
            Don&apos;t have an account?{" "}
            <Link
              href="/auth/sign-up"
              className="text-primary-600 hover:text-primary-700 font-semibold"
            >
              Sign up
            </Link>
          </>
        ) : (
          <>
            {path === "sign-up" ? "Already have an account? " : "Remembered your password? "}
            <Link
              href="/auth/sign-in"
              className="text-primary-600 hover:text-primary-700 font-semibold"
            >
              Sign in
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
