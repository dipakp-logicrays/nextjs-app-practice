import { Suspense } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import AuthPage, { generateStaticParams } from "@/app/auth/[path]/page";
import { AuthPageContent } from "@/components/auth/AuthPageContent";
import { AuthViewClient } from "@/components/auth/AuthViewClient";

const mockPush = vi.fn();
const mockRefresh = vi.fn();
const mockNotFound = vi.fn(() => {
  throw new Error("NEXT_NOT_FOUND");
});
let mockSearchParams = new URLSearchParams();

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
  useSearchParams: () => mockSearchParams,
  notFound: () => mockNotFound(),
}));

const mockSignInEmail = vi.fn();
const mockSignUpEmail = vi.fn();
const mockRequestPasswordReset = vi.fn();
const mockResetPassword = vi.fn();

vi.mock("@/lib/auth/client", () => ({
  authClient: {
    signIn: {
      email: (...args: unknown[]) => mockSignInEmail(...args),
    },
    signUp: {
      email: (...args: unknown[]) => mockSignUpEmail(...args),
    },
    requestPasswordReset: (...args: unknown[]) =>
      mockRequestPasswordReset(...args),
    resetPassword: (...args: unknown[]) => mockResetPassword(...args),
  },
}));

describe("AuthView", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockSearchParams = new URLSearchParams();
  });

  it("renders Sign In form, submits email/password via authClient, and shows invalid credentials errors", async () => {
    mockSignInEmail.mockResolvedValueOnce({
      data: null,
      error: { message: "Invalid email or password" },
    });

    const { rerender } = render(<AuthViewClient path="sign-in" />);

    expect(
      screen.getByRole("heading", { name: /sign in/i }),
    ).toBeInTheDocument();

    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", { name: /sign in/i });

    fireEvent.change(emailInput, { target: { value: "alice@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "wrong-password" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockSignInEmail).toHaveBeenCalledWith({
        email: "alice@example.com",
        password: "wrong-password",
      });
    });

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid email or password",
    );
    expect(mockPush).not.toHaveBeenCalled();

    // Now test successful sign-in with safe redirectTo
    mockSearchParams = new URLSearchParams("redirectTo=/users");
    rerender(<AuthViewClient path="sign-in" />);
    mockSignInEmail.mockResolvedValueOnce({
      data: { user: { id: "u1", email: "alice@example.com" } },
      error: null,
    });

    fireEvent.change(passwordInput, { target: { value: "correct-password" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockSignInEmail).toHaveBeenCalledWith({
        email: "alice@example.com",
        password: "correct-password",
      });
    });

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/users");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it("renders Sign Up form and registers a new account via authClient.signUp.email", async () => {
    mockSignUpEmail.mockResolvedValueOnce({
      data: { user: { id: "u2", name: "Bob Smith", email: "bob@example.com" } },
      error: null,
    });

    render(<AuthViewClient path="sign-up" />);

    expect(
      screen.getByRole("heading", { name: /create account|sign up/i }),
    ).toBeInTheDocument();

    const nameInput = screen.getByLabelText(/name/i);
    const emailInput = screen.getByLabelText(/email/i);
    const passwordInput = screen.getByLabelText(/password/i);
    const submitButton = screen.getByRole("button", {
      name: /create account|sign up/i,
    });

    fireEvent.change(nameInput, { target: { value: "Bob Smith" } });
    fireEvent.change(emailInput, { target: { value: "bob@example.com" } });
    fireEvent.change(passwordInput, { target: { value: "secret123!" } });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockSignUpEmail).toHaveBeenCalledWith({
        name: "Bob Smith",
        email: "bob@example.com",
        password: "secret123!",
      });
    });

    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith("/");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });

  it("renders Reset Password form cleanly when signed out and rejects unsafe redirectTo targets", async () => {
    // Unsafe redirectTo targets should fall back to "/" during sign-in
    for (const unsafeTarget of [
      "//evil.com",
      "/a/..//host",
      "https://evil.com/dashboard",
      "/\\evil.com",
    ]) {
      mockPush.mockClear();
      mockRefresh.mockClear();
      mockSearchParams = new URLSearchParams(`redirectTo=${encodeURIComponent(unsafeTarget)}`);
      mockSignInEmail.mockResolvedValueOnce({
        data: { user: { id: "u1", email: "alice@example.com" } },
        error: null,
      });

      const { unmount } = render(<AuthViewClient path="sign-in" />);
      fireEvent.change(screen.getByLabelText(/email/i), {
        target: { value: "alice@example.com" },
      });
      fireEvent.change(screen.getByLabelText(/password/i), {
        target: { value: "secret123!" },
      });
      fireEvent.click(screen.getByRole("button", { name: /sign in/i }));

      await waitFor(() => {
        expect(mockPush).toHaveBeenCalledWith("/");
      });
      unmount();
    }

    // Reset Password renders cleanly when signed out and submits token + newPassword
    mockSearchParams = new URLSearchParams("token=reset-token-123");
    mockResetPassword.mockResolvedValueOnce({
      data: { status: true },
      error: null,
    });

    render(<AuthViewClient path="reset-password" />);

    expect(
      screen.getByRole("heading", { name: /reset password/i }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/new password/i), {
      target: { value: "NewSecurePass123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /reset password/i }));

    await waitFor(() => {
      expect(mockResetPassword).toHaveBeenCalledWith({
        newPassword: "NewSecurePass123!",
        token: "reset-token-123",
      });
    });

    expect(
      await screen.findByText(/password has been reset/i),
    ).toBeInTheDocument();
  });

  it("submits Forgot Password email via authClient.requestPasswordReset and validates auth route params", async () => {
    mockRequestPasswordReset.mockResolvedValueOnce({
      data: { status: true },
      error: null,
    });

    render(<AuthViewClient path="forgot-password" />);

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: "alice@example.com" },
    });
    fireEvent.click(
      screen.getByRole("button", { name: /send reset link/i }),
    );

    await waitFor(() => {
      expect(mockRequestPasswordReset).toHaveBeenCalledWith({
        email: "alice@example.com",
        redirectTo: expect.stringMatching(/\/auth\/reset-password$/),
      });
    });

    expect(
      await screen.findByText(/we sent a password reset link/i),
    ).toBeInTheDocument();

    expect(generateStaticParams()).toEqual([
      { path: "sign-in" },
      { path: "sign-up" },
      { path: "forgot-password" },
      { path: "reset-password" },
    ]);

    await expect(
      AuthPageContent({ params: Promise.resolve({ path: "unknown-route" }) }),
    ).rejects.toThrow("NEXT_NOT_FOUND");
    expect(mockNotFound).toHaveBeenCalled();

    const pageElement = AuthPage({
      params: Promise.resolve({ path: "sign-in" }),
    });
    expect(pageElement.type).toBe("main");
    expect(pageElement.props.children.type).toBe(Suspense);
  });
});
