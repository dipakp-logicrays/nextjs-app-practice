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

  it("highlights the active navigation link for Dashboard and Customers in Sidebar", () => {
    mockUsePathname.mockReturnValue("/");
    const { rerender } = render(<Sidebar />);

    expect(screen.getByText("COMPANY")).toBeInTheDocument();
    expect(screen.getByText("Main Menu")).toBeInTheDocument();

    const dashboardLink = screen.getByRole("link", { name: /dashboard/i });
    const customersLink = screen.getByRole("link", { name: /customers/i });

    expect(dashboardLink).toHaveAttribute("href", "/");
    expect(customersLink).toHaveAttribute("href", "/customers");
    expect(dashboardLink).toHaveAttribute("aria-current", "page");
    expect(dashboardLink).toHaveClass("bg-primary-50", "text-primary-600");
    expect(customersLink).not.toHaveAttribute("aria-current");
    expect(customersLink).not.toHaveClass("bg-primary-50");

    mockUsePathname.mockReturnValue("/customers");
    rerender(<Sidebar />);

    const activeCustomersLink = screen.getByRole("link", { name: /customers/i });
    const inactiveDashboardLink = screen.getByRole("link", {
      name: /dashboard/i,
    });

    expect(activeCustomersLink).toHaveAttribute("aria-current", "page");
    expect(activeCustomersLink).toHaveClass("bg-primary-50", "text-primary-600");
    expect(inactiveDashboardLink).not.toHaveAttribute("aria-current");
    expect(inactiveDashboardLink).not.toHaveClass("bg-primary-50");
  });
});
