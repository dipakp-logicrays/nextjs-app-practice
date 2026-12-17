import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MobileNav } from "@/components/layout/MobileNav";

const mockUsePathname = vi.fn<() => string>();
const mockPush = vi.fn();
const mockRefresh = vi.fn();

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
  useRouter: () => ({
    push: mockPush,
    refresh: mockRefresh,
  }),
}));

const mockUseSession = vi.fn();
const mockSignOut = vi.fn();

vi.mock("@/lib/auth/client", () => ({
  authClient: {
    useSession: () => mockUseSession(),
    signOut: () => mockSignOut(),
  },
}));

describe("MobileNav", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUsePathname.mockReturnValue("/");
    mockUseSession.mockReturnValue({
      data: null,
      isPending: false,
    });
    mockSignOut.mockResolvedValue({ data: { success: true }, error: null });
  });

  it("toggles mobile navigation drawer open and closed via hamburger button", () => {
    render(<MobileNav />);

    const toggleButton = screen.getByRole("button", {
      name: /navigation menu/i,
    });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("COMPANY")).toBeInTheDocument();

    // Drawer nav links are not mounted while closed
    expect(
      screen.queryByRole("link", { name: /dashboard/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /users/i }),
    ).not.toBeInTheDocument();

    // Open drawer via hamburger button
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");

    const dashboardLink = screen.getByRole("link", { name: /dashboard/i });
    const usersLink = screen.getByRole("link", { name: /users/i });
    expect(dashboardLink).toHaveAttribute("href", "/");
    expect(dashboardLink).toHaveAttribute("aria-current", "page");
    expect(usersLink).toHaveAttribute("href", "/users");

    // Close via Escape key
    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("link", { name: /users/i }),
    ).not.toBeInTheDocument();

    // Re-open and close via nav link click
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("link", { name: /users/i }));
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("link", { name: /users/i }),
    ).not.toBeInTheDocument();

    // Re-open and close via hamburger toggle
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
  });

  it("displays signed-in user info and triggers signOut in mobile drawer", async () => {
    mockUseSession.mockReturnValue({
      data: {
        user: {
          id: "user-1",
          name: "Alice Johnson",
          email: "alice@example.com",
        },
        session: { id: "sess-1" },
      },
      isPending: false,
    });

    render(<MobileNav />);

    fireEvent.click(
      screen.getByRole("button", { name: /navigation menu/i }),
    );

    expect(screen.getByText("Alice Johnson")).toBeInTheDocument();
    expect(screen.getByText("alice@example.com")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /sign out/i }));

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith("/auth/sign-in");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });
});
