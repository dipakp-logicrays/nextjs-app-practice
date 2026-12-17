import { act, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import UsersPage from "@/app/(dashboard)/users/page";
import * as usersApi from "@/lib/api/users";

vi.mock("@/lib/api/users", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/users")>();
  return {
    ...actual,
    fetchUsers: vi.fn(),
  };
});

describe("UsersPage", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders UsersPage with interactive directory controls inside dashboard content", async () => {
    const fetchMock = vi.mocked(usersApi.fetchUsers).mockResolvedValueOnce({
      data: [
        {
          id: 1,
          firstName: "Alice",
          lastName: "Johnson",
          dateOfBirth: "1992-04-09",
          phoneNumber: "+31 612345678",
          email: "alice@example.com",
          bankAccountNumber: "1234567890",
          createdAt: "2026-01-01T00:00:00.000Z",
          updatedAt: "2026-01-01T00:00:00.000Z",
        },
      ],
      meta: {
        page: 1,
        pageSize: 10,
        total: 1,
        totalPages: 1,
      },
    });

    const { container } = render(<UsersPage />);

    await act(async () => {
      await Promise.resolve();
    });

    expect(
      screen.getByRole("heading", { level: 1, name: /users/i }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole("button", { name: /create user/i }),
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText("Search...")).toBeInTheDocument();

    expect(fetchMock).toHaveBeenCalledTimes(1);

    const table = screen.getByRole("table");
    expect(within(table).getByText("Alice")).toBeInTheDocument();
    expect(within(table).getByText("Johnson")).toBeInTheDocument();
    expect(
      within(table).getByRole("button", { name: /first name/i }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("navigation", { name: "Pagination" }),
    ).toBeInTheDocument();

    // Landmark ownership belongs to DashboardShell
    expect(container.querySelector("main")).toBeNull();
  });
});
