import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { MobileNav } from "@/components/layout/MobileNav";

const mockUsePathname = vi.fn<() => string>();

vi.mock("next/navigation", () => ({
  usePathname: () => mockUsePathname(),
}));

describe("MobileNav", () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue("/");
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
      screen.queryByRole("link", { name: /customers/i }),
    ).not.toBeInTheDocument();

    // Open drawer via hamburger button
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");

    const dashboardLink = screen.getByRole("link", { name: /dashboard/i });
    const customersLink = screen.getByRole("link", { name: /customers/i });
    expect(dashboardLink).toHaveAttribute("href", "/");
    expect(dashboardLink).toHaveAttribute("aria-current", "page");
    expect(customersLink).toHaveAttribute("href", "/customers");

    // Close via Escape key
    fireEvent.keyDown(document, { key: "Escape" });
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("link", { name: /customers/i }),
    ).not.toBeInTheDocument();

    // Re-open and close via nav link click
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(screen.getByRole("link", { name: /customers/i }));
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
    expect(
      screen.queryByRole("link", { name: /customers/i }),
    ).not.toBeInTheDocument();

    // Re-open and close via hamburger toggle
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(toggleButton);
    expect(toggleButton).toHaveAttribute("aria-expanded", "false");
  });
});
