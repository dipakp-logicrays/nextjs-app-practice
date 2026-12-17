import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import CustomersPage from "@/app/(dashboard)/customers/page";

describe("CustomersPage", () => {
  it("renders Customers page header, Create Customer button, and Search input", () => {
    const { container } = render(<CustomersPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /customers/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /create customer/i }),
    ).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText("Search...");
    expect(searchInput).toBeInTheDocument();

    // Clean empty-state table and mobile card containers ready for CRUD plan
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(
      screen.getAllByText(/no customers/i).length,
    ).toBeGreaterThanOrEqual(1);

    // Landmark ownership belongs to DashboardShell
    expect(container.querySelector("main")).toBeNull();
  });
});
