import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DashboardPage from "@/app/(dashboard)/page";

describe("DashboardPage", () => {
  it("renders Dashboard overview heading and navigation cards on root route", () => {
    const { container } = render(<DashboardPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /dashboard/i }),
    ).toBeInTheDocument();

    const customersCardLink = screen.getByRole("link", {
      name: /customers/i,
    });
    expect(customersCardLink).toHaveAttribute("href", "/customers");

    // Landmark ownership belongs to DashboardShell
    expect(container.querySelector("main")).toBeNull();
  });
});
