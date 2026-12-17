import { readFileSync } from "node:fs";
import path from "node:path";
import { getTableConfig } from "drizzle-orm/pg-core";
import { describe, expect, expectTypeOf, it } from "vitest";
import { users, type NewUser, type User } from "@/db/schema";
import { users as usersSchema } from "@/db/schemas/users";

describe("Vitest and project setup", () => {
  it("resolves the @ path alias to project root inside Vitest", () => {
    expect(users).toBeDefined();
    expect(typeof users).toBe("object");
  });

  it("exports users table and inferred User types from db/schema barrel", () => {
    expect(users).toBe(usersSchema);
    expect(users.id).toBeDefined();
    expect(users.firstName).toBeDefined();
    expect(users.lastName).toBeDefined();
    expect(users.dateOfBirth).toBeDefined();
    expect(users.phoneNumber).toBeDefined();
    expect(users.email).toBeDefined();
    expect(users.bankAccountNumber).toBeDefined();
    expect(users.password).toBeDefined();
    expect(users.createdAt).toBeDefined();
    expect(users.updatedAt).toBeDefined();
    expectTypeOf<User>().toMatchTypeOf<typeof users.$inferSelect>();
    expectTypeOf<NewUser>().toMatchTypeOf<typeof users.$inferInsert>();
  });

  it("keeps Drizzle schema consistent with existing migration snapshots", () => {
    const projectRoot = process.cwd();
    const journalPath = path.join(projectRoot, "db/migrations/meta/_journal.json");
    const journal = JSON.parse(readFileSync(journalPath, "utf8")) as {
      entries: Array<{ idx: number; tag: string }>;
    };
    const latestEntry = journal.entries[journal.entries.length - 1];
    const snapshotPrefix = String(latestEntry.idx).padStart(4, "0");
    const snapshotPath = path.join(
      projectRoot,
      `db/migrations/meta/${snapshotPrefix}_snapshot.json`,
    );
    const snapshot = JSON.parse(readFileSync(snapshotPath, "utf8")) as {
      tables: Record<
        string,
        { name: string; columns: Record<string, { name: string }> }
      >;
    };

    const tableConfig = getTableConfig(users);
    const snapshotTable = snapshot.tables["public.users"];
    const schemaColumns = tableConfig.columns.map((col) => col.name).sort();
    const snapshotColumns = Object.keys(snapshotTable.columns).sort();

    expect(tableConfig.name).toBe(snapshotTable.name);
    expect(schemaColumns).toEqual(snapshotColumns);
  });
});
