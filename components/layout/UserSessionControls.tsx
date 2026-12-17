"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui";
import { authClient } from "@/lib/auth/client";

export interface UserSessionControlsProps {
  onNavigate?: () => void;
}

/** Displays the active authenticated user and provides sign-out navigation controls. */
export function UserSessionControls({ onNavigate }: UserSessionControlsProps) {
  const router = useRouter();
  const [isSigningOut, setIsSigningOut] = useState(false);

  const sessionState = authClient.useSession();
  const user = sessionState?.data?.user ?? null;
  const isPending = sessionState?.isPending ?? false;

  async function handleSignOut() {
    setIsSigningOut(true);

    try {
      await authClient.signOut();
      onNavigate?.();
      router.push("/auth/sign-in");
      router.refresh();
    } finally {
      setIsSigningOut(false);
    }
  }

  if (isPending) {
    return (
      <div className="border-border border-t pt-4">
        <p className="text-caption text-neutral-400">Loading session...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="border-border border-t pt-4">
        <Link
          href="/auth/sign-in"
          onClick={onNavigate}
          className="text-body-2 text-primary-600 hover:text-primary-700 inline-flex font-semibold"
        >
          Sign in
        </Link>
      </div>
    );
  }

  const displayName = user.name?.trim() || user.email;

  return (
    <div className="border-border flex flex-col gap-3 border-t pt-4">
      <div className="min-w-0">
        <p className="text-subtitle-2 truncate text-neutral-900">
          {displayName}
        </p>
        {user.name && user.email ? (
          <p className="text-caption truncate text-neutral-500">{user.email}</p>
        ) : null}
      </div>

      <Button
        type="button"
        variant="secondary"
        size="sm"
        isLoading={isSigningOut}
        disabled={isSigningOut}
        onClick={handleSignOut}
        className="w-full justify-start"
      >
        <LogOut className="h-4 w-4" aria-hidden="true" />
        <span>Sign out</span>
      </Button>
    </div>
  );
}
