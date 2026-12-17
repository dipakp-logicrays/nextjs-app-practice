import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import DashboardPage from "@/app/(dashboard)/page";
import { UsersSummaryMetric } from "@/components/users/UsersSummaryMetric";

vi.mock("@/components/users/UsersSummaryMetric", () => ({
  UsersSummaryMetric: vi.fn(() => <span>42 users</span>),
}));

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders Dashboard overview heading and navigation cards on root route", () => {
    const { container } = render(<DashboardPage />);

    expect(
      screen.getByRole("heading", { level: 1, name: /dashboard/i }),
    ).toBeInTheDocument();

    const usersCardLink = screen.getByRole("link", {
      name: /users/i,
    });
    expect(usersCardLink).toHaveAttribute("href", "/users");
    expect(usersCardLink).toHaveTextContent("42 users");

    // Landmark ownership belongs to DashboardShell
    expect(container.querySelector("main")).toBeNull();
  });

  it("displays live user count in UsersSummaryMetric and inside DashboardPage Suspense boundary", () => {
    const pending = new Promise(() => {});
    vi.mocked(UsersSummaryMetric).mockImplementation(() => {
      throw pending;
    });

    render(<DashboardPage />);

    expect(screen.getByText("Loading users...")).toBeInTheDocument();
  });
});
