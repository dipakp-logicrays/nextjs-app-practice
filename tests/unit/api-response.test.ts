import { describe, expect, it } from "vitest";
import { errorResponse, successResponse } from "@/lib/api/response";

describe("API response helpers", () => {
  it("returns standardized success JSON envelope with status 200 and optional meta", async () => {
    const basicResponse = successResponse({ id: 1, name: "Ada" });
    expect(basicResponse.status).toBe(200);
    await expect(basicResponse.json()).resolves.toEqual({
      data: { id: 1, name: "Ada" },
      error: null,
    });

    const metaResponse = successResponse([{ id: 1 }], {
      status: 201,
      meta: { page: 1, pageSize: 10, total: 1, totalPages: 1 },
    });
    expect(metaResponse.status).toBe(201);
    await expect(metaResponse.json()).resolves.toEqual({
      data: [{ id: 1 }],
      meta: { page: 1, pageSize: 10, total: 1, totalPages: 1 },
      error: null,
    });
  });

  it("returns standardized error JSON envelope with status code and error details", async () => {
    const defaultErrorResponse = errorResponse({
      code: "INTERNAL_ERROR",
      message: "Something went wrong",
    });
    expect(defaultErrorResponse.status).toBe(500);
    await expect(defaultErrorResponse.json()).resolves.toEqual({
      data: null,
      error: {
        code: "INTERNAL_ERROR",
        message: "Something went wrong",
      },
    });

    const validationErrorResponse = errorResponse(
      {
        code: "VALIDATION_ERROR",
        message: "Invalid input",
        details: { field: "page" },
      },
      400
    );
    expect(validationErrorResponse.status).toBe(400);
    await expect(validationErrorResponse.json()).resolves.toEqual({
      data: null,
      error: {
        code: "VALIDATION_ERROR",
        message: "Invalid input",
        details: { field: "page" },
      },
    });
  });
});
