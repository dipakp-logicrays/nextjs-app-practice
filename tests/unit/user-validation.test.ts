import { describe, expect, it } from "vitest";
import {
  createUserSchema,
  updateUserSchema,
  userQuerySchema,
} from "@/lib/validations/user";

const validPayload = {
  firstName: "  Ada  ",
  lastName: "  Lovelace ",
  dateOfBirth: "1990-05-14",
  phoneNumber: " +1 (555) 234-5678 ",
  email: "  Ada.Lovelace@Example.COM ",
  bankAccountNumber: "1234-5678-9012",
};

describe("user validation schemas", () => {
  it("validates valid createUserSchema payloads and normalizes email casing", () => {
    const parsed = createUserSchema.parse(validPayload);

    expect(parsed).toEqual({
      firstName: "Ada",
      lastName: "Lovelace",
      dateOfBirth: "1990-05-14",
      phoneNumber: "+1 (555) 234-5678",
      email: "ada.lovelace@example.com",
      bankAccountNumber: "1234-5678-9012",
    });
  });

  it("rejects invalid dateOfBirth, malformed email, non-numeric bankAccountNumber, or empty updateUserSchema payloads", () => {
    expect(
      createUserSchema.safeParse({ ...validPayload, dateOfBirth: "14-05-1990" })
        .success
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ ...validPayload, dateOfBirth: "2024-02-31" })
        .success
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ ...validPayload, dateOfBirth: "2023-02-29" })
        .success
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ ...validPayload, dateOfBirth: "2999-01-01" })
        .success
    ).toBe(false);

    expect(
      createUserSchema.safeParse({ ...validPayload, email: "not-an-email" })
        .success
    ).toBe(false);

    expect(
      createUserSchema.safeParse({ ...validPayload, phoneNumber: "abc" })
        .success
    ).toBe(false);
    expect(
      createUserSchema.safeParse({ ...validPayload, phoneNumber: "123456" })
        .success
    ).toBe(false);
    expect(
      createUserSchema.safeParse({
        ...validPayload,
        phoneNumber: "1234567890123456",
      }).success
    ).toBe(false);

    expect(
      createUserSchema.safeParse({
        ...validPayload,
        bankAccountNumber: "1234-ABCD-5678",
      }).success
    ).toBe(false);
    expect(
      createUserSchema.safeParse({
        ...validPayload,
        bankAccountNumber: "1234567",
      }).success
    ).toBe(false);
    expect(
      createUserSchema.safeParse({
        ...validPayload,
        bankAccountNumber: "123456789012345678901",
      }).success
    ).toBe(false);

    expect(updateUserSchema.safeParse({}).success).toBe(false);
    expect(updateUserSchema.safeParse({ firstName: undefined }).success).toBe(
      false
    );
    expect(
      updateUserSchema.parse({ email: "  GRACE@EXAMPLE.COM " })
    ).toEqual({
      email: "grace@example.com",
    });
  });

  it("parses userQuerySchema with defaults including empty strings and rejects unsupported sortBy fields", () => {
    expect(userQuerySchema.parse({})).toEqual({
      page: 1,
      pageSize: 10,
      sortBy: "createdAt",
      sortOrder: "desc",
    });

    expect(
      userQuerySchema.parse({
        page: "",
        pageSize: "",
        search: "",
        sortBy: "",
        sortOrder: "",
      })
    ).toEqual({
      page: 1,
      pageSize: 10,
      sortBy: "createdAt",
      sortOrder: "desc",
    });

    expect(
      userQuerySchema.parse({
        page: "2",
        pageSize: "25",
        search: "  ada  ",
        sortBy: "firstName",
        sortOrder: "asc",
      })
    ).toEqual({
      page: 2,
      pageSize: 25,
      search: "ada",
      sortBy: "firstName",
      sortOrder: "asc",
    });

    for (const sortBy of [
      "id",
      "firstName",
      "lastName",
      "dateOfBirth",
      "email",
      "createdAt",
    ] as const) {
      expect(userQuerySchema.parse({ sortBy }).sortBy).toBe(sortBy);
    }

    expect(userQuerySchema.safeParse({ sortBy: "password" }).success).toBe(
      false
    );
    expect(
      userQuerySchema.safeParse({ sortBy: "bankAccountNumber" }).success
    ).toBe(false);
    expect(userQuerySchema.safeParse({ sortOrder: "random" }).success).toBe(
      false
    );
  });
});
