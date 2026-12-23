import type { Database } from "@sqlite.org/sqlite-wasm";
import { migrations } from "./001_create_expenses";

export function getUserVersion(database: Database): number {
  const rows = database.exec({
    sql: "PRAGMA user_version",
    rowMode: "array",
    returnValue: "resultRows",
  });
  const value = rows[0]?.[0];
  return typeof value === "number" ? value : 0;
}

export function applyMigrations(database: Database): number {
  let version = getUserVersion(database);

  for (const migration of migrations) {
    if (migration.version <= version) {
      continue;
    }

    database.exec(migration.sql);
    database.exec(`PRAGMA user_version = ${migration.version}`);
    version = migration.version;
  }

  return version;
}
