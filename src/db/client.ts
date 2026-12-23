import type { Expense } from "./schemas/expenseSchema";

export type DatabaseRequestPayload =
  | { type: "open" }
  | { type: "write"; value: string }
  | { type: "read" }
  | { type: "count" }
  | { type: "expense-add"; expense: Expense }
  | {
      type: "expense-update";
      id: string;
      amount: number;
      label: string;
      spentOn: string;
      updatedAt: string;
    }
  | { type: "expense-delete"; id: string; deletedAt: string }
  | { type: "expense-restore"; expenses: Expense[] }
  | { type: "expense-list-day"; spentOn: string }
  | { type: "expense-list-month"; month: string }
  | { type: "expense-total-day"; spentOn: string }
  | { type: "expense-total-month"; month: string }
  | { type: "expense-frequent-labels"; limit: number };

export type DatabaseRequest = DatabaseRequestPayload & { id: number };

export type DatabaseResponse =
  | { id: number; ok: true; type: "open" }
  | { id: number; ok: true; type: "write" }
  | { id: number; ok: true; type: "read"; value: string | null }
  | { id: number; ok: true; type: "count"; value: number }
  | { id: number; ok: true; type: "expense-write" }
  | { id: number; ok: true; type: "expense-list"; expenses: Expense[] }
  | {
      id: number;
      ok: true;
      type: "expense-total";
      total: number;
      count: number;
    }
  | { id: number; ok: true; type: "expense-frequent-labels"; labels: string[] }
  | { id: number; ok: false; error: string };

class DatabaseClient {
  private worker: Worker | null = null;
  private requestId = 0;
  private readonly pending = new Map<
    number,
    { resolve: (response: DatabaseResponse) => void }
  >();

  private ensureWorker(): Worker {
    if (this.worker) {
      return this.worker;
    }

    const worker = new Worker(new URL("./worker.ts", import.meta.url), {
      type: "module",
    });

    worker.onmessage = (event: MessageEvent<DatabaseResponse>) => {
      const response = event.data;
      const pending = this.pending.get(response.id);

      if (!pending) {
        return;
      }

      this.pending.delete(response.id);
      pending.resolve(response);
    };

    worker.onerror = (event) => {
      for (const [id, pending] of this.pending) {
        pending.resolve({
          id,
          ok: false,
          error: event.message || "Le Worker SQLite a rencontré une erreur.",
        });
      }
      this.pending.clear();
    };

    this.worker = worker;
    return worker;
  }

  request(request: DatabaseRequestPayload): Promise<DatabaseResponse> {
    const id = ++this.requestId;
    const worker = this.ensureWorker();

    return new Promise((resolve) => {
      this.pending.set(id, { resolve });
      worker.postMessage({ ...request, id } as DatabaseRequest);
    });
  }

  terminate(): void {
    this.worker?.terminate();
    this.worker = null;
  }
}

export const databaseClient = new DatabaseClient();
