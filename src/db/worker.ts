import sqlite3InitModule, {
  type Database,
  type SAHPoolUtil,
} from "@sqlite.org/sqlite-wasm";
import type { DatabaseRequest, DatabaseResponse } from "./client";
import { applyMigrations } from "./migrations/migrationRunner";
import { expenseSchema, type Expense } from "./schemas/expenseSchema";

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
  applyMigrations(database);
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

function expenseRows(
  sql: string,
  bind?: readonly (string | number | null)[],
): Expense[] {
  if (!database) {
    throw new Error("La base n'est pas ouverte.");
  }

  const rows = database.exec({
    sql,
    bind,
    rowMode: "object",
    returnValue: "resultRows",
  });

  return rows.map((row) =>
    expenseSchema.parse({
      id: row.id,
      amount: row.amount,
      label: row.label,
      spent_on: row.spent_on,
      created_at: row.created_at,
      updated_at: row.updated_at,
      deleted_at: row.deleted_at ?? null,
    }),
  );
}

async function handleExpenseRequest(
  request: DatabaseRequest,
): Promise<DatabaseResponse | null> {
  if (!database) {
    throw new Error("La base n'est pas ouverte.");
  }

  if (request.type === "expense-add") {
    database.exec({
      sql: `
        INSERT INTO expenses (
          id, amount, label, spent_on, created_at, updated_at, deleted_at
        ) VALUES (?, ?, ?, ?, ?, ?, NULL)
      `,
      bind: [
        request.expense.id,
        request.expense.amount,
        request.expense.label,
        request.expense.spent_on,
        request.expense.created_at,
        request.expense.updated_at,
      ],
    });
    return { id: request.id, ok: true, type: "expense-write" };
  }

  if (request.type === "expense-update") {
    database.exec({
      sql: `
        UPDATE expenses
        SET amount = ?, label = ?, spent_on = ?, updated_at = ?, deleted_at = NULL
        WHERE id = ? AND deleted_at IS NULL
      `,
      bind: [
        request.amount,
        request.label,
        request.spentOn,
        request.updatedAt,
        request.id,
      ],
    });
    return { id: request.id, ok: true, type: "expense-write" };
  }

  if (request.type === "expense-delete") {
    database.exec({
      sql: `
        UPDATE expenses
        SET deleted_at = ?, updated_at = ?
        WHERE id = ? AND deleted_at IS NULL
      `,
      bind: [request.deletedAt, request.deletedAt, request.id],
    });
    return { id: request.id, ok: true, type: "expense-write" };
  }

  if (request.type === "expense-restore") {
    database.exec("BEGIN");
    try {
      for (const expense of request.expenses) {
        database.exec({
          sql: `
            INSERT INTO expenses (
              id, amount, label, spent_on, created_at, updated_at, deleted_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
              amount = excluded.amount,
              label = excluded.label,
              spent_on = excluded.spent_on,
              created_at = excluded.created_at,
              updated_at = excluded.updated_at,
              deleted_at = excluded.deleted_at
            WHERE excluded.updated_at > expenses.updated_at
          `,
          bind: [
            expense.id,
            expense.amount,
            expense.label,
            expense.spent_on,
            expense.created_at,
            expense.updated_at,
            expense.deleted_at,
          ],
        });
      }
      database.exec("COMMIT");
    } catch (error) {
      database.exec("ROLLBACK");
      throw error;
    }
    return { id: request.id, ok: true, type: "expense-write" };
  }

  if (request.type === "expense-list-day") {
    const expenses = expenseRows(
      `
        SELECT id, amount, label, spent_on, created_at, updated_at, deleted_at
        FROM expenses
        WHERE spent_on = ? AND deleted_at IS NULL
        ORDER BY created_at ASC
      `,
      [request.spentOn],
    );
    return { id: request.id, ok: true, type: "expense-list", expenses };
  }

  if (request.type === "expense-list-month") {
    const expenses = expenseRows(
      `
        SELECT id, amount, label, spent_on, created_at, updated_at, deleted_at
        FROM expenses
        WHERE substr(spent_on, 1, 7) = ? AND deleted_at IS NULL
        ORDER BY spent_on ASC, created_at ASC
      `,
      [request.month],
    );
    return { id: request.id, ok: true, type: "expense-list", expenses };
  }

  if (
    request.type === "expense-total-day" ||
    request.type === "expense-total-month"
  ) {
    const isDay = request.type === "expense-total-day";
    const value = isDay ? request.spentOn : request.month;
    const sql = isDay
      ? `
        SELECT COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count
        FROM expenses
        WHERE spent_on = ? AND deleted_at IS NULL
      `
      : `
        SELECT COALESCE(SUM(amount), 0) AS total, COUNT(*) AS count
        FROM expenses
        WHERE substr(spent_on, 1, 7) = ? AND deleted_at IS NULL
      `;
    const rows = database.exec({
      sql,
      bind: [value],
      rowMode: "object",
      returnValue: "resultRows",
    });
    const total = rows[0]?.total;
    const count = rows[0]?.count;
    return {
      id: request.id,
      ok: true,
      type: "expense-total",
      total: typeof total === "number" ? total : 0,
      count: typeof count === "number" ? count : 0,
    };
  }

  if (request.type === "expense-frequent-labels") {
    const rows = database.exec({
      sql: `
        SELECT label
        FROM expenses
        WHERE deleted_at IS NULL
        GROUP BY label
        ORDER BY COUNT(*) DESC, label ASC
        LIMIT ?
      `,
      bind: [request.limit],
      rowMode: "array",
      returnValue: "resultRows",
    });
    const labels = rows
      .map((row) => row[0])
      .filter((label): label is string => typeof label === "string");
    return {
      id: request.id,
      ok: true,
      type: "expense-frequent-labels",
      labels,
    };
  }

  return null;
}

async function handleRequest(
  request: DatabaseRequest,
): Promise<DatabaseResponse> {
  if (request.type === "open") {
    await openDatabase();
    return { id: request.id, ok: true, type: "open" };
  }

  await openDatabase();

  const expenseResponse = await handleExpenseRequest(request);
  if (expenseResponse) {
    return expenseResponse;
  }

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
