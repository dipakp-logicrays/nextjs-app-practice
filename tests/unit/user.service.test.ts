import { asc, desc, eq, ilike, or } from "drizzle-orm";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  createUser,
  deleteUser,
  DuplicateEmailError,
  getUserById,
  getUsersSummary,
  listUsers,
  updateUser,
} from "@/services/user.service";

vi.mock("@/db", () => ({
  db: {
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

const sampleTimestamp = new Date("2025-01-15T10:30:00.000Z");

function makeUserRow(overrides: Partial<{
  id: number;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phoneNumber: string;
  email: string;
  bankAccountNumber: string;
  createdAt: Date;
  updatedAt: Date;
}> = {}) {
  return {
    id: 1,
    firstName: "Ada",
    lastName: "Lovelace",
    dateOfBirth: "1990-05-14",
    phoneNumber: "+1 555-234-5678",
    email: "ada@example.com",
    bankAccountNumber: "1234-5678-9012",
    createdAt: sampleTimestamp,
    updatedAt: sampleTimestamp,
    ...overrides,
  };
}

describe("user.service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("lists paginated users with search filter, sorting, and PaginationMeta", async () => {
    const row = makeUserRow({ id: 7, firstName: "Ada" });

    const listOffsetMock = vi.fn().mockResolvedValueOnce([row]);
    const listLimitMock = vi.fn().mockReturnValue({ offset: listOffsetMock });
    const listOrderByMock = vi.fn().mockReturnValue({ limit: listLimitMock });
    const listWhereMock = vi.fn().mockReturnValue({ orderBy: listOrderByMock });
    const listFromMock = vi.fn().mockReturnValue({ where: listWhereMock });

    const countWhereMock = vi.fn().mockResolvedValueOnce([{ count: 12 }]);
    const countFromMock = vi.fn().mockReturnValue({ where: countWhereMock });

    vi.mocked(db.select)
      .mockReturnValueOnce({ from: listFromMock } as never)
      .mockReturnValueOnce({ from: countFromMock } as never);

    const result = await listUsers({
      page: 2,
      pageSize: 5,
      search: "  ada ",
      sortBy: "firstName",
      sortOrder: "asc",
    });

    const expectedFilter = or(
      ilike(users.firstName, "%ada%"),
      ilike(users.lastName, "%ada%"),
      ilike(users.email, "%ada%"),
      ilike(users.phoneNumber, "%ada%"),
      ilike(users.bankAccountNumber, "%ada%")
    );

    expect(listFromMock).toHaveBeenCalledWith(users);
    expect(listWhereMock).toHaveBeenCalledWith(expectedFilter);
    expect(listOrderByMock).toHaveBeenCalledWith(
      asc(users.firstName),
      asc(users.id)
    );
    expect(listLimitMock).toHaveBeenCalledWith(5);
    expect(listOffsetMock).toHaveBeenCalledWith(5);

    expect(countFromMock).toHaveBeenCalledWith(users);
    expect(countWhereMock).toHaveBeenCalledWith(expectedFilter);

    expect(result).toEqual({
      data: [
        {
          id: 7,
          firstName: "Ada",
          lastName: "Lovelace",
          dateOfBirth: "1990-05-14",
          phoneNumber: "+1 555-234-5678",
          email: "ada@example.com",
          bankAccountNumber: "1234-5678-9012",
          createdAt: "2025-01-15T10:30:00.000Z",
          updatedAt: "2025-01-15T10:30:00.000Z",
        },
      ],
      meta: {
        page: 2,
        pageSize: 5,
        total: 12,
        totalPages: 3,
      },
    });

    // Defaults and empty totalPages === 0
    const defaultOffsetMock = vi.fn().mockResolvedValueOnce([]);
    const defaultLimitMock = vi.fn().mockReturnValue({ offset: defaultOffsetMock });
    const defaultOrderByMock = vi.fn().mockReturnValue({ limit: defaultLimitMock });
    const defaultWhereMock = vi.fn().mockReturnValue({ orderBy: defaultOrderByMock });
    const defaultFromMock = vi.fn().mockReturnValue({ where: defaultWhereMock });

    const zeroCountWhereMock = vi.fn().mockResolvedValueOnce([{ count: 0 }]);
    const zeroCountFromMock = vi.fn().mockReturnValue({ where: zeroCountWhereMock });

    vi.mocked(db.select)
      .mockReturnValueOnce({ from: defaultFromMock } as never)
      .mockReturnValueOnce({ from: zeroCountFromMock } as never);

    const emptyResult = await listUsers();

    expect(defaultWhereMock).toHaveBeenCalledWith(undefined);
    expect(defaultOrderByMock).toHaveBeenCalledWith(
      desc(users.createdAt),
      asc(users.id)
    );
    expect(defaultLimitMock).toHaveBeenCalledWith(10);
    expect(defaultOffsetMock).toHaveBeenCalledWith(0);
    expect(emptyResult).toEqual({
      data: [],
      meta: {
        page: 1,
        pageSize: 10,
        total: 0,
        totalPages: 0,
      },
    });
  });

  it("omits password field from all selected and returned user records", async () => {
    const rowWithPassword = {
      ...makeUserRow({ id: 3 }),
      password: "secret-hash-should-never-leak",
    };

    const listOffsetMock = vi.fn().mockResolvedValueOnce([rowWithPassword]);
    const listLimitMock = vi.fn().mockReturnValue({ offset: listOffsetMock });
    const listOrderByMock = vi.fn().mockReturnValue({ limit: listLimitMock });
    const listWhereMock = vi.fn().mockReturnValue({ orderBy: listOrderByMock });
    const listFromMock = vi.fn().mockReturnValue({ where: listWhereMock });

    const countWhereMock = vi.fn().mockResolvedValueOnce([{ count: 1 }]);
    const countFromMock = vi.fn().mockReturnValue({ where: countWhereMock });

    vi.mocked(db.select)
      .mockReturnValueOnce({ from: listFromMock } as never)
      .mockReturnValueOnce({ from: countFromMock } as never);

    const listResult = await listUsers();
    const listSelectProjection = vi.mocked(db.select).mock.calls[0]?.[0] as Record<
      string,
      unknown
    >;

    expect(listSelectProjection).toBeDefined();
    expect("password" in listSelectProjection).toBe(false);
    expect(Object.keys(listSelectProjection).sort()).toEqual([
      "bankAccountNumber",
      "createdAt",
      "dateOfBirth",
      "email",
      "firstName",
      "id",
      "lastName",
      "phoneNumber",
      "updatedAt",
    ]);
    expect("password" in listResult.data[0]).toBe(false);

    // getUserById when found
    const byIdLimitMock = vi.fn().mockResolvedValueOnce([rowWithPassword]);
    const byIdWhereMock = vi.fn().mockReturnValue({ limit: byIdLimitMock });
    const byIdFromMock = vi.fn().mockReturnValue({ where: byIdWhereMock });

    vi.mocked(db.select).mockReturnValueOnce({ from: byIdFromMock } as never);

    const foundUser = await getUserById(3);
    const byIdSelectProjection = vi.mocked(db.select).mock.calls[2]?.[0] as Record<
      string,
      unknown
    >;

    expect("password" in byIdSelectProjection).toBe(false);
    expect(byIdWhereMock).toHaveBeenCalledWith(eq(users.id, 3));
    expect(byIdLimitMock).toHaveBeenCalledWith(1);
    expect(foundUser).not.toBeNull();
    expect("password" in (foundUser as unknown as Record<string, unknown>)).toBe(false);

    // getUserById when missing
    const missingLimitMock = vi.fn().mockResolvedValueOnce([]);
    const missingWhereMock = vi.fn().mockReturnValue({ limit: missingLimitMock });
    const missingFromMock = vi.fn().mockReturnValue({ where: missingWhereMock });

    vi.mocked(db.select).mockReturnValueOnce({ from: missingFromMock } as never);

    const missingUser = await getUserById(999);
    expect(missingUser).toBeNull();
  });

  it("creates a user and throws DuplicateEmailError on unique email conflict", async () => {
    const createdRow = makeUserRow({
      id: 10,
      email: "ada.lovelace@example.com",
    });

    const returningMock = vi.fn().mockResolvedValueOnce([createdRow]);
    const valuesMock = vi.fn().mockReturnValue({ returning: returningMock });
    vi.mocked(db.insert).mockReturnValueOnce({ values: valuesMock } as never);

    const created = await createUser({
      firstName: "Ada",
      lastName: "Lovelace",
      dateOfBirth: "1990-05-14",
      phoneNumber: "+1 555-234-5678",
      email: "  Ada.Lovelace@Example.COM ",
      bankAccountNumber: "1234-5678-9012",
    });

    expect(db.insert).toHaveBeenCalledWith(users);
    expect(valuesMock).toHaveBeenCalledWith({
      firstName: "Ada",
      lastName: "Lovelace",
      dateOfBirth: "1990-05-14",
      phoneNumber: "+1 555-234-5678",
      email: "ada.lovelace@example.com",
      bankAccountNumber: "1234-5678-9012",
    });

    const returningProjection = returningMock.mock.calls[0]?.[0] as Record<
      string,
      unknown
    >;
    expect(returningProjection).toBeDefined();
    expect("password" in returningProjection).toBe(false);
    expect(created).toEqual({
      id: 10,
      firstName: "Ada",
      lastName: "Lovelace",
      dateOfBirth: "1990-05-14",
      phoneNumber: "+1 555-234-5678",
      email: "ada.lovelace@example.com",
      bankAccountNumber: "1234-5678-9012",
      createdAt: "2025-01-15T10:30:00.000Z",
      updatedAt: "2025-01-15T10:30:00.000Z",
    });

    // Direct Postgres 23505 error
    const directReturningMock = vi
      .fn()
      .mockRejectedValueOnce(Object.assign(new Error("duplicate"), { code: "23505" }));
    const directValuesMock = vi
      .fn()
      .mockReturnValue({ returning: directReturningMock });
    vi.mocked(db.insert).mockReturnValueOnce({ values: directValuesMock } as never);

    await expect(
      createUser({
        firstName: "Ada",
        lastName: "Lovelace",
        dateOfBirth: "1990-05-14",
        phoneNumber: "+1 555-234-5678",
        email: "ada.lovelace@example.com",
        bankAccountNumber: "1234-5678-9012",
      })
    ).rejects.toBeInstanceOf(DuplicateEmailError);

    // Wrapped DrizzleQueryError { cause: { code: "23505" } }
    const wrappedReturningMock = vi.fn().mockRejectedValueOnce(
      Object.assign(new Error("Failed query"), {
        cause: { code: "23505" },
      })
    );
    const wrappedValuesMock = vi
      .fn()
      .mockReturnValue({ returning: wrappedReturningMock });
    vi.mocked(db.insert).mockReturnValueOnce({ values: wrappedValuesMock } as never);

    await expect(
      createUser({
        firstName: "Ada",
        lastName: "Lovelace",
        dateOfBirth: "1990-05-14",
        phoneNumber: "+1 555-234-5678",
        email: "ada.lovelace@example.com",
        bankAccountNumber: "1234-5678-9012",
      })
    ).rejects.toBeInstanceOf(DuplicateEmailError);

    // Non-23505 error propagates unchanged
    const otherError = new Error("connection lost");
    const otherReturningMock = vi.fn().mockRejectedValueOnce(otherError);
    const otherValuesMock = vi
      .fn()
      .mockReturnValue({ returning: otherReturningMock });
    vi.mocked(db.insert).mockReturnValueOnce({ values: otherValuesMock } as never);

    await expect(
      createUser({
        firstName: "Ada",
        lastName: "Lovelace",
        dateOfBirth: "1990-05-14",
        phoneNumber: "+1 555-234-5678",
        email: "ada.lovelace@example.com",
        bankAccountNumber: "1234-5678-9012",
      })
    ).rejects.toThrow("connection lost");
  });

  it("updates an existing user and returns null when user is missing", async () => {
    const updatedRow = makeUserRow({
      id: 4,
      firstName: "Grace",
      email: "grace@example.com",
    });

    const returningMock = vi.fn().mockResolvedValueOnce([updatedRow]);
    const whereMock = vi.fn().mockReturnValue({ returning: returningMock });
    const setMock = vi.fn().mockReturnValue({ where: whereMock });
    vi.mocked(db.update).mockReturnValueOnce({ set: setMock } as never);

    const updated = await updateUser(4, {
      firstName: "Grace",
      email: "  Grace@Example.COM ",
    });

    expect(db.update).toHaveBeenCalledWith(users);
    const setPayload = setMock.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(setPayload.firstName).toBe("Grace");
    expect(setPayload.email).toBe("grace@example.com");
    expect(setPayload.updatedAt).toBeInstanceOf(Date);
    expect(whereMock).toHaveBeenCalledWith(eq(users.id, 4));
    expect("password" in (returningMock.mock.calls[0]?.[0] as Record<string, unknown>)).toBe(
      false
    );
    expect(updated).toEqual({
      id: 4,
      firstName: "Grace",
      lastName: "Lovelace",
      dateOfBirth: "1990-05-14",
      phoneNumber: "+1 555-234-5678",
      email: "grace@example.com",
      bankAccountNumber: "1234-5678-9012",
      createdAt: "2025-01-15T10:30:00.000Z",
      updatedAt: "2025-01-15T10:30:00.000Z",
    });

    // Missing user returns null
    const missingReturningMock = vi.fn().mockResolvedValueOnce([]);
    const missingWhereMock = vi
      .fn()
      .mockReturnValue({ returning: missingReturningMock });
    const missingSetMock = vi.fn().mockReturnValue({ where: missingWhereMock });
    vi.mocked(db.update).mockReturnValueOnce({ set: missingSetMock } as never);

    const missing = await updateUser(999, { firstName: "Nobody" });
    expect(missing).toBeNull();
    expect(
      "email" in (missingSetMock.mock.calls[0]?.[0] as Record<string, unknown>)
    ).toBe(false);

    // Wrapped 23505 on update throws DuplicateEmailError
    const conflictReturningMock = vi.fn().mockRejectedValueOnce({
      cause: { code: "23505" },
    });
    const conflictWhereMock = vi
      .fn()
      .mockReturnValue({ returning: conflictReturningMock });
    const conflictSetMock = vi.fn().mockReturnValue({ where: conflictWhereMock });
    vi.mocked(db.update).mockReturnValueOnce({ set: conflictSetMock } as never);

    await expect(
      updateUser(4, { email: "taken@example.com" })
    ).rejects.toBeInstanceOf(DuplicateEmailError);
  });

  it("deletes an existing user and returns summary count for dashboard", async () => {
    const deletedRow = makeUserRow({ id: 9 });

    const returningMock = vi.fn().mockResolvedValueOnce([deletedRow]);
    const whereMock = vi.fn().mockReturnValue({ returning: returningMock });
    vi.mocked(db.delete).mockReturnValueOnce({ where: whereMock } as never);

    const deleted = await deleteUser(9);

    expect(db.delete).toHaveBeenCalledWith(users);
    expect(whereMock).toHaveBeenCalledWith(eq(users.id, 9));
    expect(
      "password" in (returningMock.mock.calls[0]?.[0] as Record<string, unknown>)
    ).toBe(false);
    expect(deleted).toEqual({
      id: 9,
      firstName: "Ada",
      lastName: "Lovelace",
      dateOfBirth: "1990-05-14",
      phoneNumber: "+1 555-234-5678",
      email: "ada@example.com",
      bankAccountNumber: "1234-5678-9012",
      createdAt: "2025-01-15T10:30:00.000Z",
      updatedAt: "2025-01-15T10:30:00.000Z",
    });

    // Missing user returns null
    const missingReturningMock = vi.fn().mockResolvedValueOnce([]);
    const missingWhereMock = vi
      .fn()
      .mockReturnValue({ returning: missingReturningMock });
    vi.mocked(db.delete).mockReturnValueOnce({ where: missingWhereMock } as never);

    expect(await deleteUser(404)).toBeNull();

    // Dashboard summary count
    const summaryFromMock = vi.fn().mockResolvedValueOnce([{ count: 42 }]);
    vi.mocked(db.select).mockReturnValueOnce({ from: summaryFromMock } as never);

    expect(await getUsersSummary()).toEqual({ totalUsers: 42 });
    expect(summaryFromMock).toHaveBeenCalledWith(users);

    // Dashboard summary fallback when no rows returned
    const emptySummaryFromMock = vi.fn().mockResolvedValueOnce([]);
    vi.mocked(db.select).mockReturnValueOnce({
      from: emptySummaryFromMock,
    } as never);

    expect(await getUsersSummary()).toEqual({ totalUsers: 0 });
  });
});
