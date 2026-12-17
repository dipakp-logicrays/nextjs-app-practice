import { describe, expectTypeOf, it } from "vitest";
import type { ApiError, ApiResponse, PaginationMeta } from "@/types/api";
import type { UserDto, UserInput } from "@/types/user";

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
});
