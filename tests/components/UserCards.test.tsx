import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { UserCards } from "@/components/users/UserCards";
import { UserTable } from "@/components/users/UserTable";
import type { UserDto } from "@/types/user";

const SAMPLE_USERS: UserDto[] = [
  {
    id: 1,
    firstName: "Alice",
    lastName: "Johnson",
    dateOfBirth: "1992-04-09",
    phoneNumber: "5551234567",
    email: "alice@example.com",
    bankAccountNumber: "1234567890",
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: 2,
    firstName: "Bob",
    lastName: "Smith",
    dateOfBirth: "1985-11-23",
    phoneNumber: "+1 415 555 0199",
    email: "bob@example.com",
    bankAccountNumber: "9876543210",
    createdAt: "2026-01-02T00:00:00.000Z",
    updatedAt: "2026-01-02T00:00:00.000Z",
  },
];

describe("UserCards", () => {
  it("renders mobile UserCards with mailto email link and action buttons", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    const { container } = render(
      <UserCards
        users={SAMPLE_USERS}
        startIndex={10}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    expect(container.firstElementChild).toHaveClass("md:hidden");

    expect(screen.getByText("#11")).toBeInTheDocument();
    expect(screen.getByText("Alice Johnson")).toBeInTheDocument();
    expect(screen.getByText("09.04.1992")).toBeInTheDocument();
    expect(screen.getByText("(555) 123-4567")).toBeInTheDocument();
    expect(screen.getByText("1-23-45-67-890")).toBeInTheDocument();

    const aliceEmailLink = screen.getByRole("link", {
      name: "alice@example.com",
    });
    expect(aliceEmailLink).toHaveAttribute("href", "mailto:alice@example.com");

    const bobEmailLink = screen.getByRole("link", {
      name: "bob@example.com",
    });
    expect(bobEmailLink).toHaveAttribute("href", "mailto:bob@example.com");

    fireEvent.click(screen.getByRole("button", { name: "Edit Alice Johnson" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(SAMPLE_USERS[0]);

    fireEvent.click(screen.getByRole("button", { name: "Delete Bob Smith" }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(SAMPLE_USERS[1]);
  });

  it("renders loading and empty states cleanly in UserTable and UserCards", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    // UserTable loading state keeps table and column headers rendered with skeleton rows
    const { rerender: rerenderTable } = render(
      <UserTable users={[]} isLoading onEdit={onEdit} onDelete={onDelete} />,
    );

    const table = screen.getByRole("table");
    expect(table).toBeInTheDocument();
    expect(table).toHaveAttribute("aria-busy", "true");
    expect(
      screen.getByRole("columnheader", { name: /first name/i }),
    ).toBeInTheDocument();
    expect(
      screen.getAllByTestId("user-table-skeleton-row").length,
    ).toBeGreaterThanOrEqual(3);
    expect(screen.queryByText(/no users found/i)).not.toBeInTheDocument();

    // UserTable empty state
    rerenderTable(
      <UserTable
        users={[]}
        isLoading={false}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(
      screen.queryByTestId("user-table-skeleton-row"),
    ).not.toBeInTheDocument();
    expect(screen.getByText(/no users found/i)).toBeInTheDocument();

    // UserCards loading state
    const { rerender: rerenderCards } = render(
      <UserCards users={[]} isLoading onEdit={onEdit} onDelete={onDelete} />,
    );

    expect(
      screen.getAllByTestId("user-card-skeleton").length,
    ).toBeGreaterThanOrEqual(2);
    expect(screen.queryAllByText(/no users found/i)).toHaveLength(1); // only from the rendered UserTable above

    // UserCards empty state
    rerenderCards(
      <UserCards
        users={[]}
        isLoading={false}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    expect(screen.queryByTestId("user-card-skeleton")).not.toBeInTheDocument();
    expect(screen.getAllByText(/no users found/i)).toHaveLength(2);
  });
});
