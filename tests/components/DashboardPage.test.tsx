import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import DashboardPage from "@/app/(dashboard)/page";

describe("DashboardPage", () => {
  it("renders Dashboard overview heading and navigation cards on root route", () => {
    const { container } = render(<DashboardPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /dashboard/i }),
    ).toBeInTheDocument();

    const usersCardLink = screen.getByRole("link", {
      name: /users/i,
    });
    expect(usersCardLink).toHaveAttribute("href", "/users");

    // Landmark ownership belongs to DashboardShell
    expect(container.querySelector("main")).toBeNull();
  });
});
