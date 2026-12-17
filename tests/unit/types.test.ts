import { describe, expectTypeOf, it } from "vitest";
import type { ApiError, ApiResponse, PaginationMeta } from "@/types/api";
import type {
  SortOrder,
  UserDto,
  UserInput,
  UserListParams,
  UserSortField,
  UsersSummary,
} from "@/types/user";

describe("Shared TypeScript DTOs", () => {
  it("defines ApiError, PaginationMeta, and ApiResponse contracts", () => {
    expectTypeOf<ApiError>().toEqualTypeOf<{
      code: string;
      message: string;
      details?: unknown;
    }>();

    expectTypeOf<PaginationMeta>().toEqualTypeOf<{
      page: number;
      pageSize: number;
      total: number;
      totalPages: number;
    }>();

    expectTypeOf<ApiResponse<UserDto[], PaginationMeta>>().toEqualTypeOf<{
      data: UserDto[] | null;
      meta?: PaginationMeta;
      error: ApiError | null;
    }>();
  });

  it("defines UserDto and UserInput contracts", () => {
    expectTypeOf<UserDto>().toEqualTypeOf<{
      id: number | string;
      firstName: string;
      lastName: string;
      dateOfBirth: string;
      phoneNumber: string;
      email: string;
      bankAccountNumber: string;
      createdAt: string;
      updatedAt: string;
    }>();

    expectTypeOf<UserInput>().toEqualTypeOf<{
      firstName: string;
      lastName: string;
      dateOfBirth: string;
      phoneNumber: string;
      email: string;
      bankAccountNumber: string;
    }>();
  });

  it("defines UserSortField and UserListParams types in types/user.ts", () => {
    expectTypeOf<SortOrder>().toEqualTypeOf<"asc" | "desc">();
    expectTypeOf<UserSortField>().toEqualTypeOf<
      "id" | "firstName" | "lastName" | "dateOfBirth" | "email" | "createdAt"
    >();
    expectTypeOf<UserListParams>().toEqualTypeOf<{
      page?: number;
      pageSize?: number;
      search?: string;
      sortBy?: UserSortField;
      sortOrder?: SortOrder;
    }>();
    expectTypeOf<UsersSummary>().toEqualTypeOf<{
      totalUsers: number;
    }>();
  });
});
