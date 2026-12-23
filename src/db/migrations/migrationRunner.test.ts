// @vitest-environment node

import sqlite3InitModule from "@sqlite.org/sqlite-wasm";
import { describe, expect, it } from "vitest";
import { applyMigrations, getUserVersion } from "./migrationRunner";

describe("migrations SQLite", () => {
  it("peut être rejouée sans erreur sur une base existante", async () => {
    const sqlite3 = await sqlite3InitModule();
    const database = new sqlite3.oo1.DB(":memory:", "ct");

    expect(applyMigrations(database)).toBe(1);
    expect(applyMigrations(database)).toBe(1);
    expect(getUserVersion(database)).toBe(1);

    database.exec(
      "INSERT INTO expenses (id, amount, label, spent_on, created_at, updated_at) VALUES ('1', 500, 'Pain', '2026-12-23', '2026-12-23T00:00:00.000Z', '2026-12-23T00:00:00.000Z')",
    );
    expect(
      database.exec({
        sql: "SELECT COUNT(*) FROM expenses",
        returnValue: "resultRows",
        rowMode: "array",
      }),
    ).toEqual([[1]]);

    database.close();
  });
});
