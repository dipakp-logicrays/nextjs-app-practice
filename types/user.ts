/** Serialized user record returned by API and UI layers (excludes sensitive credentials). */
export interface UserDto {
  id: number | string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  phoneNumber: string;
  email: string;
  bankAccountNumber: string;
  createdAt: string;
  updatedAt: string;
}

/** Input payload for creating or updating a user. */
export type UserInput = Omit<UserDto, "id" | "createdAt" | "updatedAt">;

/** Sort direction for list queries. */
export type SortOrder = "asc" | "desc";

/** Allowed sortable columns on the users directory. */
export type UserSortField =
  | "id"
  | "firstName"
  | "lastName"
  | "dateOfBirth"
  | "email"
  | "createdAt";

/** Query parameters for listing users with pagination, search, and sorting. */
export interface UserListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  sortBy?: UserSortField;
  sortOrder?: SortOrder;
}

/** Aggregate summary returned alongside user directory views. */
export interface UsersSummary {
  totalUsers: number;
}
