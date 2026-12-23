import sqlite3InitModule, {
  type Database,
  type SAHPoolUtil,
} from "@sqlite.org/sqlite-wasm";
import type { DatabaseRequest, DatabaseResponse } from "./client";

let database: Database | null = null;
let pool: SAHPoolUtil | null = null;

async function openDatabase(): Promise<void> {
  if (database) {
    return;
  }

  const sqlite3 = await sqlite3InitModule();
  pool = await sqlite3.installOpfsSAHPoolVfs({
    directory: "akwe-wema",
  });

  database = new pool.OpfsSAHPoolDb("/akwe-wema.sqlite3");
  database.exec(`
    CREATE TABLE IF NOT EXISTS diagnostics (
      id TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);
}

function readValue(): string | null {
  if (!database) {
    throw new Error("La base n'est pas ouverte.");
  }

  const rows = database.exec({
    sql: "SELECT value FROM diagnostics WHERE id = 'proof'",
    rowMode: "object",
    returnValue: "resultRows",
  });

  if (rows.length === 0) {
    return null;
  }

  const value = rows[0]?.value;
  return typeof value === "string" ? value : null;
}

async function handleRequest(
  request: DatabaseRequest,
): Promise<DatabaseResponse> {
  if (request.type === "open") {
    await openDatabase();
    return { id: request.id, ok: true, type: "open" };
  }

  await openDatabase();

  if (request.type === "write") {
    if (!database) {
      throw new Error("La base n'est pas ouverte.");
    }

    database.exec({
      sql: `
        INSERT INTO diagnostics (id, value)
        VALUES ('proof', ?)
        ON CONFLICT(id) DO UPDATE SET value = excluded.value
      `,
      bind: [request.value],
    });
    return { id: request.id, ok: true, type: "write" };
  }

  if (request.type === "read") {
    return {
      id: request.id,
      ok: true,
      type: "read",
      value: readValue(),
    };
  }

  if (!database) {
    throw new Error("La base n'est pas ouverte.");
  }

  const rows = database.exec({
    sql: "SELECT COUNT(*) AS value FROM diagnostics",
    rowMode: "object",
    returnValue: "resultRows",
  });
  const count = rows[0]?.value;

  return {
    id: request.id,
    ok: true,
    type: "count",
    value: typeof count === "number" ? count : 0,
  };
}

self.onmessage = async (event: MessageEvent<DatabaseRequest>) => {
  const request = event.data;

  try {
    const response = await handleRequest(request);
    self.postMessage(response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Échec de l'opération SQLite.";
    const response: DatabaseResponse = {
      id: request.id,
      ok: false,
      error: message,
    };
    self.postMessage(response);
  }
};
