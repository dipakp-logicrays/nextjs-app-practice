import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { UsersDirectoryClient } from "@/components/users/UsersDirectoryClient";
import * as usersApi from "@/lib/api/users";
import type { PaginationMeta } from "@/types/api";
import type { UserDto } from "@/types/user";

vi.mock("@/lib/api/users", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/api/users")>();
  return {
    ...actual,
    fetchUsers: vi.fn(),
    createUser: vi.fn(),
    updateUser: vi.fn(),
    deleteUser: vi.fn(),
  };
});

const SAMPLE_USERS: UserDto[] = [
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

const PAGE_TWO_USERS: UserDto[] = [
  {
    id: 11,
    firstName: "Clara",
    lastName: "Oswald",
    dateOfBirth: "1990-03-11",
    phoneNumber: "+44 7700900111",
    email: "clara@example.com",
    bankAccountNumber: "1122334455",
    createdAt: "2026-01-03T00:00:00.000Z",
    updatedAt: "2026-01-03T00:00:00.000Z",
  },
];

function makeMeta(overrides: Partial<PaginationMeta> = {}): PaginationMeta {
  return {
    page: 1,
    pageSize: 10,
    total: 12,
    totalPages: 2,
    ...overrides,
  };
}

describe("UsersDirectoryClient", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("fetches and renders paginated users with debounced search and sorting in UsersDirectoryClient", async () => {
    const fetchMock = vi.mocked(usersApi.fetchUsers);
    fetchMock
      .mockResolvedValueOnce({
        data: SAMPLE_USERS,
        meta: makeMeta({ page: 1, total: 12, totalPages: 2 }),
      })
      .mockResolvedValueOnce({
        data: PAGE_TWO_USERS,
        meta: makeMeta({ page: 2, total: 12, totalPages: 2 }),
      })
      .mockResolvedValueOnce({
        data: [SAMPLE_USERS[0]],
        meta: makeMeta({ page: 1, total: 1, totalPages: 1 }),
      })
      .mockResolvedValueOnce({
        data: [SAMPLE_USERS[0]],
        meta: makeMeta({ page: 1, total: 1, totalPages: 1 }),
      })
      .mockResolvedValueOnce({
        data: [SAMPLE_USERS[0]],
        meta: makeMeta({ page: 1, total: 1, totalPages: 1 }),
      });

    render(<UsersDirectoryClient />);

    await act(async () => {
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenLastCalledWith(
      {
        page: 1,
        pageSize: 10,
        search: undefined,
        sortBy: "createdAt",
        sortOrder: "desc",
      },
      { signal: expect.any(AbortSignal) },
    );

    const table = screen.getByRole("table");
    expect(within(table).getByText("Alice")).toBeInTheDocument();
    expect(within(table).getByText("Bob")).toBeInTheDocument();
    expect(within(table).getByText("1")).toBeInTheDocument();
    expect(within(table).getByText("2")).toBeInTheDocument();

    // Navigate to page 2 and verify startIndex = (2 - 1) * 10 = 10 -> row #11
    fireEvent.click(screen.getByRole("button", { name: "2" }));
    await act(async () => {
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenLastCalledWith(
      {
        page: 2,
        pageSize: 10,
        search: undefined,
        sortBy: "createdAt",
        sortOrder: "desc",
      },
      { signal: expect.any(AbortSignal) },
    );
    expect(within(table).getByText("Clara")).toBeInTheDocument();
    expect(within(table).getByText("11")).toBeInTheDocument();

    // Debounced search resets page to 1 after 300ms
    const searchInput = screen.getByPlaceholderText("Search...");
    fireEvent.change(searchInput, { target: { value: "alice" } });

    await act(async () => {
      await vi.advanceTimersByTimeAsync(250);
    });
    expect(
      fetchMock.mock.calls.some((call) => call[0]?.search === "alice"),
    ).toBe(false);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(100);
    });

    expect(fetchMock).toHaveBeenLastCalledWith(
      {
        page: 1,
        pageSize: 10,
        search: "alice",
        sortBy: "createdAt",
        sortOrder: "desc",
      },
      { signal: expect.any(AbortSignal) },
    );
    expect(within(table).getByText("Alice")).toBeInTheDocument();

    // Sorting by First Name ascends then toggles to descend
    const firstNameSortBtn = within(table).getByRole("button", {
      name: /first name/i,
    });
    fireEvent.click(firstNameSortBtn);
    await act(async () => {
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenLastCalledWith(
      {
        page: 1,
        pageSize: 10,
        search: "alice",
        sortBy: "firstName",
        sortOrder: "asc",
      },
      { signal: expect.any(AbortSignal) },
    );

    fireEvent.click(firstNameSortBtn);
    await act(async () => {
      await Promise.resolve();
    });

    expect(fetchMock).toHaveBeenLastCalledWith(
      {
        page: 1,
        pageSize: 10,
        search: "alice",
        sortBy: "firstName",
        sortOrder: "desc",
      },
      { signal: expect.any(AbortSignal) },
    );
  });

  it("opens Create User modal from UsersToolbar and refreshes list after creation", async () => {
    const createdUser: UserDto = {
      id: 99,
      firstName: "Ada",
      lastName: "Lovelace",
      dateOfBirth: "1992-12-10",
      phoneNumber: "+31 612345678",
      email: "ada@example.com",
      bankAccountNumber: "5555666677",
      createdAt: "2026-01-04T00:00:00.000Z",
      updatedAt: "2026-01-04T00:00:00.000Z",
    };

    const fetchMock = vi.mocked(usersApi.fetchUsers);
    fetchMock
      .mockResolvedValueOnce({
        data: SAMPLE_USERS,
        meta: makeMeta({ page: 1, total: 2, totalPages: 1 }),
      })
      .mockResolvedValueOnce({
        data: [createdUser, ...SAMPLE_USERS],
        meta: makeMeta({ page: 1, total: 3, totalPages: 1 }),
      });

    const createMock = vi
      .mocked(usersApi.createUser)
      .mockResolvedValueOnce(createdUser);

    render(<UsersDirectoryClient />);

    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.click(screen.getByRole("button", { name: /create user/i }));

    const dialog = screen.getByRole("dialog", { name: "Create User" });
    expect(dialog).toBeInTheDocument();

    fireEvent.change(within(dialog).getByLabelText("First Name"), {
      target: { value: "Ada" },
    });
    fireEvent.change(within(dialog).getByLabelText("Last Name"), {
      target: { value: "Lovelace" },
    });
    fireEvent.change(within(dialog).getByLabelText("Date of Birth"), {
      target: { value: "1992-12-10" },
    });
    fireEvent.change(within(dialog).getByLabelText("E-mail"), {
      target: { value: "ada@example.com" },
    });
    fireEvent.change(within(dialog).getByLabelText("Phone Number"), {
      target: { value: "612345678" },
    });
    fireEvent.change(within(dialog).getByLabelText("Bank Account Number"), {
      target: { value: "5555666677" },
    });

    fireEvent.click(within(dialog).getByRole("button", { name: "Create" }));

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(createMock).toHaveBeenCalledTimes(1);
    expect(createMock).toHaveBeenCalledWith({
      firstName: "Ada",
      lastName: "Lovelace",
      dateOfBirth: "1992-12-10",
      email: "ada@example.com",
      phoneNumber: "+31 612345678",
      bankAccountNumber: "5555666677",
    });

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    const table = screen.getByRole("table");
    expect(within(table).getByText("Ada")).toBeInTheDocument();
  });

  it("opens Edit and Delete modals from row actions and updates rendered user list", async () => {
    const editedAlice: UserDto = {
      ...SAMPLE_USERS[0],
      firstName: "Alicia",
    };

    const fetchMock = vi.mocked(usersApi.fetchUsers);
    fetchMock
      .mockResolvedValueOnce({
        data: SAMPLE_USERS,
        meta: makeMeta({ page: 1, total: 2, totalPages: 1 }),
      })
      .mockResolvedValueOnce({
        data: [editedAlice, SAMPLE_USERS[1]],
        meta: makeMeta({ page: 1, total: 2, totalPages: 1 }),
      })
      .mockResolvedValueOnce({
        data: [editedAlice],
        meta: makeMeta({ page: 1, total: 1, totalPages: 1 }),
      });

    const updateMock = vi
      .mocked(usersApi.updateUser)
      .mockResolvedValueOnce(editedAlice);
    const deleteMock = vi
      .mocked(usersApi.deleteUser)
      .mockResolvedValueOnce({ id: 2 });

    render(<UsersDirectoryClient />);

    await act(async () => {
      await Promise.resolve();
    });

    const table = screen.getByRole("table");
    fireEvent.click(
      within(table).getByRole("button", { name: "Edit Alice Johnson" }),
    );

    const editDialog = screen.getByRole("dialog", { name: "Edit User" });
    expect(within(editDialog).getByLabelText("First Name")).toHaveValue(
      "Alice",
    );

    fireEvent.change(within(editDialog).getByLabelText("First Name"), {
      target: { value: "Alicia" },
    });
    fireEvent.click(
      within(editDialog).getByRole("button", { name: "Save Changes" }),
    );

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(updateMock).toHaveBeenCalledWith(1, {
      firstName: "Alicia",
      lastName: "Johnson",
      dateOfBirth: "1992-04-09",
      email: "alice@example.com",
      phoneNumber: "+31 612345678",
      bankAccountNumber: "1234567890",
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(table).getByText("Alicia")).toBeInTheDocument();

    fireEvent.click(
      within(table).getByRole("button", { name: "Delete Bob Smith" }),
    );

    const deleteDialog = screen.getByRole("dialog", { name: "Delete User" });
    expect(
      within(deleteDialog).getByText(
        "Do you want to delete Bob Smith's information?",
      ),
    ).toBeInTheDocument();

    fireEvent.click(within(deleteDialog).getByRole("button", { name: "Yes" }));

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(deleteMock).toHaveBeenCalledWith(2);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(within(table).queryByText("Bob")).not.toBeInTheDocument();
    expect(within(table).getByText("Alicia")).toBeInTheDocument();
  });

  it("clamps pagination to previous page after deleting last item on page > 1", async () => {
    const fetchMock = vi.mocked(usersApi.fetchUsers);
    fetchMock
      .mockResolvedValueOnce({
        data: SAMPLE_USERS,
        meta: makeMeta({ page: 1, total: 11, totalPages: 2 }),
      })
      .mockResolvedValueOnce({
        data: PAGE_TWO_USERS,
        meta: makeMeta({ page: 2, total: 11, totalPages: 2 }),
      })
      .mockResolvedValueOnce({
        data: SAMPLE_USERS,
        meta: makeMeta({ page: 1, total: 10, totalPages: 1 }),
      });

    const deleteMock = vi
      .mocked(usersApi.deleteUser)
      .mockResolvedValueOnce({ id: 11 });

    render(<UsersDirectoryClient />);

    await act(async () => {
      await Promise.resolve();
    });

    fireEvent.click(screen.getByRole("button", { name: "2" }));
    await act(async () => {
      await Promise.resolve();
    });

    const table = screen.getByRole("table");
    expect(within(table).getByText("Clara")).toBeInTheDocument();

    fireEvent.click(
      within(table).getByRole("button", { name: "Delete Clara Oswald" }),
    );
    const deleteDialog = screen.getByRole("dialog", { name: "Delete User" });
    fireEvent.click(within(deleteDialog).getByRole("button", { name: "Yes" }));

    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(deleteMock).toHaveBeenCalledWith(11);
    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(fetchMock).toHaveBeenLastCalledWith(
      {
        page: 1,
        pageSize: 10,
        search: undefined,
        sortBy: "createdAt",
        sortOrder: "desc",
      },
      { signal: expect.any(AbortSignal) },
    );
    expect(within(table).getByText("Alice")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "1" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });
});
