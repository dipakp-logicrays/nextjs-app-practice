import { getTableConfig } from "drizzle-orm/pg-core";
import { describe, expect, expectTypeOf, it } from "vitest";
import {
  users as barrelUsers,
  type NewUser as BarrelNewUser,
  type User as BarrelUser,
} from "@/db/schema";
import { users, type NewUser, type User } from "@/db/schemas/users";

describe("users Drizzle schema", () => {
  it("defines all required user profile columns and constraints on users table", () => {
    const config = getTableConfig(users);
    expect(config.name).toBe("users");

    const columnsByName = new Map(
      config.columns.map((column) => [column.name, column]),
    );

    expect(Array.from(columnsByName.keys()).sort()).toEqual([
      "bank_account_number",
      "created_at",
      "date_of_birth",
      "email",
      "first_name",
      "id",
      "last_name",
      "password",
      "phone_number",
      "updated_at",
    ]);

    expect(columnsByName.has("name")).toBe(false);

    expect(columnsByName.get("id")).toMatchObject({
      primary: true,
      notNull: true,
    });
    expect(columnsByName.get("first_name")).toMatchObject({
      notNull: true,
      dataType: "string",
    });
    expect(columnsByName.get("last_name")).toMatchObject({
      notNull: true,
      dataType: "string",
    });
    expect(columnsByName.get("date_of_birth")).toMatchObject({
      notNull: true,
      columnType: "PgDateString",
    });
    expect(columnsByName.get("phone_number")).toMatchObject({
      notNull: true,
      dataType: "string",
    });
    expect(columnsByName.get("email")).toMatchObject({
      notNull: true,
      isUnique: true,
      dataType: "string",
    });
    expect(columnsByName.get("bank_account_number")).toMatchObject({
      notNull: true,
      dataType: "string",
    });
    expect(columnsByName.get("password")).toMatchObject({
      notNull: false,
      dataType: "string",
    });
    expect(columnsByName.get("created_at")).toMatchObject({
      notNull: true,
      hasDefault: true,
    });
    expect(columnsByName.get("updated_at")).toMatchObject({
      notNull: true,
      hasDefault: true,
    });
  });

  it("allows creating NewUser insert objects without password when optional", () => {
    const newUserWithoutPassword: NewUser = {
      firstName: "Ada",
      lastName: "Lovelace",
      dateOfBirth: "1815-12-10",
      phoneNumber: "+1-555-0100",
      email: "ada@example.com",
      bankAccountNumber: "1234567890",
    };

    const newUserWithNullPassword: NewUser = {
      ...newUserWithoutPassword,
      password: null,
    };

    expect(newUserWithoutPassword.password).toBeUndefined();
    expect(newUserWithNullPassword.password).toBeNull();
    expectTypeOf<NewUser["password"]>().toEqualTypeOf<
      string | null | undefined
    >();
  });

  it("re-exports updated users table and types from db/schema barrel", () => {
    expect(barrelUsers).toBe(users);
    expect(barrelUsers.firstName).toBeDefined();
    expect(barrelUsers.lastName).toBeDefined();
    expect(barrelUsers.dateOfBirth).toBeDefined();
    expect(barrelUsers.phoneNumber).toBeDefined();
    expect(barrelUsers.bankAccountNumber).toBeDefined();
    expect(barrelUsers.updatedAt).toBeDefined();
    expectTypeOf<BarrelUser>().toEqualTypeOf<User>();
    expectTypeOf<BarrelNewUser>().toEqualTypeOf<NewUser>();
  });
});
