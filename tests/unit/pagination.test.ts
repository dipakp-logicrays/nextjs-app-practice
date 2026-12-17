import { describe, expect, it } from "vitest";
import { paginationSchema } from "@/lib/validations/pagination";

describe("paginationSchema", () => {
  it("parses pagination query params with safe defaults for page and pageSize", () => {
    expect(paginationSchema.parse({})).toEqual({
      page: 1,
      pageSize: 10,
    });

    expect(
      paginationSchema.parse({
        page: "",
        pageSize: null,
      })
    ).toEqual({
      page: 1,
      pageSize: 10,
    });

    expect(
      paginationSchema.parse({
        page: "2",
        pageSize: "25",
        search: "grace",
        sortOrder: "desc",
      })
    ).toEqual({
      page: 2,
      pageSize: 25,
      search: "grace",
      sortOrder: "desc",
    });

    expect(
      paginationSchema.parse({
        page: 3,
        pageSize: 100,
        sortOrder: "asc",
      })
    ).toEqual({
      page: 3,
      pageSize: 100,
      sortOrder: "asc",
    });
  });

  it("rejects invalid page or out-of-range pageSize values in pagination schema", () => {
    expect(paginationSchema.safeParse({ page: 0 }).success).toBe(false);
    expect(paginationSchema.safeParse({ page: -1 }).success).toBe(false);
    expect(paginationSchema.safeParse({ page: 1.5 }).success).toBe(false);
    expect(paginationSchema.safeParse({ page: "abc" }).success).toBe(false);

    expect(paginationSchema.safeParse({ pageSize: 0 }).success).toBe(false);
    expect(paginationSchema.safeParse({ pageSize: -5 }).success).toBe(false);
    expect(paginationSchema.safeParse({ pageSize: 101 }).success).toBe(false);
    expect(paginationSchema.safeParse({ pageSize: 10.5 }).success).toBe(false);

    expect(paginationSchema.safeParse({ sortOrder: "invalid" }).success).toBe(
      false
    );
  });
});
