import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Sidebar } from "@/components/layout/Sidebar";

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

describe("Sidebar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUsePathname.mockReturnValue("/");
    mockUseSession.mockReturnValue({
      data: null,
      isPending: false,
    });
    mockSignOut.mockResolvedValue({ data: { success: true }, error: null });
  });

  it("highlights the active navigation link for Dashboard and Users in Sidebar", () => {
    mockUsePathname.mockReturnValue("/");
    const { rerender } = render(<Sidebar />);

    expect(screen.getByText("COMPANY")).toBeInTheDocument();
    expect(screen.getByText("Main Menu")).toBeInTheDocument();

    const dashboardLink = screen.getByRole("link", { name: /dashboard/i });
    const usersLink = screen.getByRole("link", { name: /users/i });

    expect(dashboardLink).toHaveAttribute("href", "/");
    expect(usersLink).toHaveAttribute("href", "/users");
    expect(dashboardLink).toHaveAttribute("aria-current", "page");
    expect(dashboardLink).toHaveClass("bg-primary-50", "text-primary-600");
    expect(usersLink).not.toHaveAttribute("aria-current");
    expect(usersLink).not.toHaveClass("bg-primary-50");

    mockUsePathname.mockReturnValue("/users");
    rerender(<Sidebar />);

    const activeUsersLink = screen.getByRole("link", { name: /users/i });
    const inactiveDashboardLink = screen.getByRole("link", {
      name: /dashboard/i,
    });

    expect(activeUsersLink).toHaveAttribute("aria-current", "page");
    expect(activeUsersLink).toHaveClass("bg-primary-50", "text-primary-600");
    expect(inactiveDashboardLink).not.toHaveAttribute("aria-current");
    expect(inactiveDashboardLink).not.toHaveClass("bg-primary-50");
  });

  it("displays signed-in user info and triggers signOut in dashboard navigation", async () => {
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

    render(<Sidebar />);

    expect(screen.getByText("Alice Johnson")).toBeInTheDocument();
    expect(screen.getByText("alice@example.com")).toBeInTheDocument();

    const signOutButton = screen.getByRole("button", { name: /sign out/i });
    fireEvent.click(signOutButton);

    await waitFor(() => {
      expect(mockSignOut).toHaveBeenCalledTimes(1);
      expect(mockPush).toHaveBeenCalledWith("/auth/sign-in");
      expect(mockRefresh).toHaveBeenCalled();
    });
  });
});
