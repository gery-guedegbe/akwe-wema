import { isFutureLocalDate } from "../../shared/lib/dates";
import { databaseClient, type DatabaseResponse } from "../client";
import {
  expenseDraftSchema,
  expenseSchema,
  type Expense,
  type ExpenseDraft,
} from "../schemas/expenseSchema";

export interface ExpenseTotal {
  total: number;
  count: number;
}

function createTimestamp(): string {
  return new Date().toISOString();
}

function requireSuccess(
  response: DatabaseResponse,
): asserts response is Extract<DatabaseResponse, { ok: true }> {
  if (!response.ok) {
    throw new Error(response.error);
  }
}

export const expenseRepository = {
  async open(): Promise<void> {
    const response = await databaseClient.request({ type: "open" });
    requireSuccess(response);
  },

  async add(draft: ExpenseDraft): Promise<Expense> {
    const parsed = expenseDraftSchema.parse(draft);
    if (isFutureLocalDate(parsed.spent_on)) {
      throw new Error("La date ne peut pas être dans le futur.");
    }

    const timestamp = createTimestamp();
    const expense = expenseSchema.parse({
      id: crypto.randomUUID(),
      amount: parsed.amount,
      label: parsed.label,
      spent_on: parsed.spent_on,
      created_at: timestamp,
      updated_at: timestamp,
      deleted_at: null,
    });

    const response = await databaseClient.request({
      type: "expense-add",
      expense,
    });
    requireSuccess(response);
    return expense;
  },

  async update(id: string, draft: ExpenseDraft): Promise<void> {
    const parsed = expenseDraftSchema.parse(draft);
    const timestamp = createTimestamp();

    const response = await databaseClient.request({
      type: "expense-update",
      expenseId: id,
      amount: parsed.amount,
      label: parsed.label,
      spentOn: parsed.spent_on,
      updatedAt: timestamp,
    });
    requireSuccess(response);
  },

  async softDelete(id: string): Promise<void> {
    const timestamp = createTimestamp();
    const response = await databaseClient.request({
      type: "expense-delete",
      expenseId: id,
      deletedAt: timestamp,
    });
    requireSuccess(response);
  },

  async undoDelete(id: string): Promise<void> {
    const response = await databaseClient.request({
      type: "expense-undo-delete",
      expenseId: id,
      updatedAt: createTimestamp(),
    });
    requireSuccess(response);
  },

  async restore(expenses: Expense[]): Promise<void> {
    const parsed = expenses.map((expense) => expenseSchema.parse(expense));
    const response = await databaseClient.request({
      type: "expense-restore",
      expenses: parsed,
    });
    requireSuccess(response);
  },

  async listByDay(spentOn: string): Promise<Expense[]> {
    const response = await databaseClient.request({
      type: "expense-list-day",
      spentOn,
    });
    requireSuccess(response);
    if (response.type !== "expense-list") {
      throw new Error("Réponse inattendue lors du chargement du jour.");
    }
    return response.expenses.map((expense) => expenseSchema.parse(expense));
  },

  async listByMonth(month: string): Promise<Expense[]> {
    const response = await databaseClient.request({
      type: "expense-list-month",
      month,
    });
    requireSuccess(response);
    if (response.type !== "expense-list") {
      throw new Error("Réponse inattendue lors du chargement du mois.");
    }
    return response.expenses.map((expense) => expenseSchema.parse(expense));
  },

  async listAll(): Promise<Expense[]> {
    const response = await databaseClient.request({ type: "expense-list-all" });
    requireSuccess(response);
    if (response.type !== "expense-list") {
      throw new Error("Réponse inattendue lors de l'export des dépenses.");
    }
    return response.expenses.map((expense) => expenseSchema.parse(expense));
  },

  async totalByDay(spentOn: string): Promise<ExpenseTotal> {
    const response = await databaseClient.request({
      type: "expense-total-day",
      spentOn,
    });
    requireSuccess(response);
    if (response.type !== "expense-total") {
      throw new Error("Réponse inattendue lors du calcul du jour.");
    }
    return { total: response.total, count: response.count };
  },

  async totalByMonth(month: string): Promise<ExpenseTotal> {
    const response = await databaseClient.request({
      type: "expense-total-month",
      month,
    });
    requireSuccess(response);
    if (response.type !== "expense-total") {
      throw new Error("Réponse inattendue lors du calcul du mois.");
    }
    return { total: response.total, count: response.count };
  },

  async frequentLabels(limit = 8): Promise<string[]> {
    const boundedLimit = Math.min(Math.max(Math.trunc(limit), 1), 120);
    const response = await databaseClient.request({
      type: "expense-frequent-labels",
      limit: boundedLimit,
    });
    requireSuccess(response);
    if (response.type !== "expense-frequent-labels") {
      throw new Error("Réponse inattendue lors des suggestions.");
    }
    return response.labels;
  },
};
