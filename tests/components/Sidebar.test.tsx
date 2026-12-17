import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Sidebar } from "@/components/layout/Sidebar";

const mockUsePathname = vi.fn<() => string>();

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
}));

describe("Sidebar", () => {
  beforeEach(() => {
    mockUsePathname.mockReset();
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
});
