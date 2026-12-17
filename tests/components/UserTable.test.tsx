import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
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

describe("UserTable", () => {
  it("renders desktop UserTable rows with formatted DOB, BAN, and action buttons", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    const { container } = render(
      <UserTable
        users={SAMPLE_USERS}
        startIndex={10}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    expect(container.firstElementChild).toHaveClass("hidden", "md:block");

    const table = screen.getByRole("table");
    expect(table).toBeInTheDocument();

    for (const header of [
      "#",
      "First Name",
      "Last Name",
      "Date of Birth",
      "Phone Number",
      "Email",
      "B A N",
      "Actions",
    ]) {
      expect(
        screen.getByRole("columnheader", { name: new RegExp(header, "i") }),
      ).toBeInTheDocument();
    }

    const rows = within(table).getAllByRole("row");
    expect(rows).toHaveLength(3); // 1 header row + 2 data rows

    const firstRow = rows[1];
    expect(within(firstRow).getByText("11")).toBeInTheDocument();
    expect(within(firstRow).getByText("Alice")).toBeInTheDocument();
    expect(within(firstRow).getByText("Johnson")).toBeInTheDocument();
    expect(within(firstRow).getByText("09.04.1992")).toBeInTheDocument();
    expect(within(firstRow).getByText("(555) 123-4567")).toBeInTheDocument();
    expect(within(firstRow).getByText("alice@example.com")).toBeInTheDocument();
    expect(within(firstRow).getByText("1-23-45-67-890")).toBeInTheDocument();
    expect(
      within(firstRow).getByRole("button", { name: "Edit Alice Johnson" }),
    ).toBeInTheDocument();
    expect(
      within(firstRow).getByRole("button", { name: "Delete Alice Johnson" }),
    ).toBeInTheDocument();

    const secondRow = rows[2];
    expect(within(secondRow).getByText("12")).toBeInTheDocument();
    expect(within(secondRow).getByText("23.11.1985")).toBeInTheDocument();
    expect(within(secondRow).getByText("9-87-65-43-210")).toBeInTheDocument();
  });

  it("triggers onSort callback when clicking sortable column headers in UserTable", () => {
    const onSort = vi.fn();

    const { rerender } = render(
      <UserTable
        users={SAMPLE_USERS}
        sortBy="firstName"
        sortOrder="asc"
        onSort={onSort}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    const firstNameHeader = screen.getByRole("columnheader", {
      name: /first name/i,
    });
    const lastNameHeader = screen.getByRole("columnheader", {
      name: /last name/i,
    });
    const dobHeader = screen.getByRole("columnheader", {
      name: /date of birth/i,
    });

    expect(firstNameHeader).toHaveAttribute("aria-sort", "ascending");
    expect(lastNameHeader).toHaveAttribute("aria-sort", "none");
    expect(dobHeader).toHaveAttribute("aria-sort", "none");

    fireEvent.click(
      within(lastNameHeader).getByRole("button", { name: /last name/i }),
    );
    expect(onSort).toHaveBeenCalledWith("lastName");

    fireEvent.click(
      within(dobHeader).getByRole("button", { name: /date of birth/i }),
    );
    expect(onSort).toHaveBeenCalledWith("dateOfBirth");

    fireEvent.click(
      within(firstNameHeader).getByRole("button", { name: /first name/i }),
    );
    expect(onSort).toHaveBeenCalledWith("firstName");

    rerender(
      <UserTable
        users={SAMPLE_USERS}
        sortBy="dateOfBirth"
        sortOrder="desc"
        onSort={onSort}
        onEdit={vi.fn()}
        onDelete={vi.fn()}
      />,
    );

    expect(
      screen.getByRole("columnheader", { name: /date of birth/i }),
    ).toHaveAttribute("aria-sort", "descending");
    expect(
      screen.getByRole("columnheader", { name: /first name/i }),
    ).toHaveAttribute("aria-sort", "none");
  });

  it("triggers onEdit and onDelete callbacks with selected user from UserTable", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();

    render(
      <UserTable users={SAMPLE_USERS} onEdit={onEdit} onDelete={onDelete} />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Edit Alice Johnson" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onEdit).toHaveBeenCalledWith(SAMPLE_USERS[0]);

    fireEvent.click(screen.getByRole("button", { name: "Delete Bob Smith" }));
    expect(onDelete).toHaveBeenCalledTimes(1);
    expect(onDelete).toHaveBeenCalledWith(SAMPLE_USERS[1]);
  });
});
