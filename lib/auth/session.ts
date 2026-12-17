import { auth } from "@/lib/auth/server";

/**
 * Retrieves the current authenticated user and session from Neon Auth,
 * or returns null when no valid session exists.
 */
export async function requireAuthenticatedUser() {
  const { data: session } = await auth.getSession();

  if (!session?.user) {
    return null;
  }

  return {
    user: session.user,
    session: session.session,
  };
}
