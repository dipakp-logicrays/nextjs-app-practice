import { describe, expectTypeOf, it } from "vitest";
import type { ApiError, ApiResponse, PaginationMeta } from "@/types/api";
import type { Customer, CustomerInput } from "@/types/customer";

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

    expectTypeOf<ApiResponse<Customer[], PaginationMeta>>().toEqualTypeOf<{
      data: Customer[] | null;
      meta?: PaginationMeta;
      error: ApiError | null;
    }>();
  });

  it("defines Customer and CustomerInput contracts", () => {
    expectTypeOf<Customer>().toEqualTypeOf<{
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

    expectTypeOf<CustomerInput>().toEqualTypeOf<{
      firstName: string;
      lastName: string;
      dateOfBirth: string;
      phoneNumber: string;
      email: string;
      bankAccountNumber: string;
    }>();
  });
});
