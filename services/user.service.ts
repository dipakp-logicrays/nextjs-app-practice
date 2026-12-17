import { asc, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { users, type User } from "@/db/schema";
import type { PaginationMeta } from "@/types/api";
import type {
  UserDto,
  UserInput,
  UserListParams,
  UserSortField,
  UsersSummary,
} from "@/types/user";

/**
 * Domain error thrown when inserting or updating a user violates the unique email constraint.
 */
export class DuplicateEmailError extends Error {
  constructor(message = "A user with this email already exists.") {
    super(message);
    this.name = "DuplicateEmailError";
  }
}

function isUniqueViolationError(
  error: unknown,
  seen = new Set<unknown>()
): boolean {
  if (!error || typeof error !== "object" || seen.has(error)) {
    return false;
  }

  seen.add(error);
  const candidate = error as { code?: unknown; cause?: unknown };
  if (candidate.code === "23505") {
    return true;
  }

  return isUniqueViolationError(candidate.cause, seen);
}

const USER_PUBLIC_COLUMNS = {
  id: users.id,
  firstName: users.firstName,
  lastName: users.lastName,
  dateOfBirth: users.dateOfBirth,
  phoneNumber: users.phoneNumber,
  email: users.email,
  bankAccountNumber: users.bankAccountNumber,
  createdAt: users.createdAt,
  updatedAt: users.updatedAt,
};

type UserRow = Omit<User, "password">;

const SORT_COLUMN_MAP = {
  id: users.id,
  firstName: users.firstName,
  lastName: users.lastName,
  dateOfBirth: users.dateOfBirth,
  email: users.email,
  createdAt: users.createdAt,
} as const satisfies Record<UserSortField, unknown>;

function toUserDto(row: UserRow): UserDto {
  return {
    id: row.id,
    firstName: row.firstName,
    lastName: row.lastName,
    dateOfBirth: row.dateOfBirth,
    phoneNumber: row.phoneNumber,
    email: row.email,
    bankAccountNumber: row.bankAccountNumber,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

function buildSearchFilter(search?: string): SQL | undefined {
  const trimmed = search?.trim();
  if (!trimmed) {
    return undefined;
  }

  const pattern = `%${trimmed}%`;
  return or(
    ilike(users.firstName, pattern),
    ilike(users.lastName, pattern),
    ilike(users.email, pattern),
    ilike(users.phoneNumber, pattern),
    ilike(users.bankAccountNumber, pattern)
  );
}

/**
 * Lists paginated users with optional search filtering and sorting.
 */
export async function listUsers(
  params: UserListParams = {}
): Promise<{ data: UserDto[]; meta: PaginationMeta }> {
  const page = params.page ?? 1;
  const pageSize = params.pageSize ?? 10;
  const sortBy = params.sortBy ?? "createdAt";
  const sortOrder = params.sortOrder ?? "desc";

  const whereClause = buildSearchFilter(params.search);
  const sortColumn = SORT_COLUMN_MAP[sortBy] ?? users.createdAt;
  const primarySort = sortOrder === "asc" ? asc(sortColumn) : desc(sortColumn);
  const offset = (page - 1) * pageSize;

  const [rows, countRows] = await Promise.all([
    db
      .select(USER_PUBLIC_COLUMNS)
      .from(users)
      .where(whereClause)
      .orderBy(primarySort, asc(users.id))
      .limit(pageSize)
      .offset(offset),
    db.select({ count: count() }).from(users).where(whereClause),
  ]);

  const total = Number(countRows[0]?.count ?? 0);
  const totalPages = total === 0 ? 0 : Math.ceil(total / pageSize);

  return {
    data: rows.map(toUserDto),
    meta: {
      page,
      pageSize,
      total,
      totalPages,
    },
  };
}

/**
 * Retrieves a single user by numeric ID, or null if not found.
 */
export async function getUserById(id: number): Promise<UserDto | null> {
  const rows = await db
    .select(USER_PUBLIC_COLUMNS)
    .from(users)
    .where(eq(users.id, id))
    .limit(1);

  const row = rows[0];
  return row ? toUserDto(row) : null;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

async function mapDuplicateEmailError<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (isUniqueViolationError(error)) {
      throw new DuplicateEmailError();
    }
    throw error;
  }
}

/**
 * Creates a new user record, normalizing email casing and mapping unique conflicts.
 */
export async function createUser(input: UserInput): Promise<UserDto> {
  return mapDuplicateEmailError(async () => {
    const [created] = await db
      .insert(users)
      .values({
        ...input,
        email: normalizeEmail(input.email),
      })
      .returning(USER_PUBLIC_COLUMNS);

    return toUserDto(created);
  });
}

/**
 * Updates an existing user record by ID, returning null if no matching user exists.
 */
export async function updateUser(
  id: number,
  input: Partial<UserInput>
): Promise<UserDto | null> {
  const payload: Partial<UserInput> & { updatedAt: Date } = {
    ...input,
    updatedAt: new Date(),
  };

  if (input.email !== undefined) {
    payload.email = normalizeEmail(input.email);
  }

  return mapDuplicateEmailError(async () => {
    const [updated] = await db
      .update(users)
      .set(payload)
      .where(eq(users.id, id))
      .returning(USER_PUBLIC_COLUMNS);

    return updated ? toUserDto(updated) : null;
  });
}

/**
 * Deletes an existing user record by ID, returning null if no matching user exists.
 */
export async function deleteUser(id: number): Promise<UserDto | null> {
  const [deleted] = await db
    .delete(users)
    .where(eq(users.id, id))
    .returning(USER_PUBLIC_COLUMNS);

  return deleted ? toUserDto(deleted) : null;
}

/**
 * Returns aggregate user metrics for the dashboard summary.
 */
export async function getUsersSummary(): Promise<UsersSummary> {
  const [row] = await db.select({ count: count() }).from(users);

  return {
    totalUsers: Number(row?.count ?? 0),
  };
}
