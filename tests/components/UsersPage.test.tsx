import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import UsersPage from "@/app/(dashboard)/users/page";

describe("UsersPage", () => {
  it("renders Users page header, Create User button, and Search input", () => {
    const { container } = render(<UsersPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /users/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /create user/i }),
    ).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText("Search...");
    expect(searchInput).toBeInTheDocument();

    // Clean empty-state table and mobile card containers ready for CRUD plan
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(
      screen.getAllByText(/no users/i).length,
    ).toBeGreaterThanOrEqual(1);

    // Landmark ownership belongs to DashboardShell
    expect(container.querySelector("main")).toBeNull();
  });
});
