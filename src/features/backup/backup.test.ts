import { describe, expect, it } from "vitest";
import { createBackup, createCsv, parseBackup } from "./backup";
import type { Expense } from "../../db/schemas/expenseSchema";

const activeExpense: Expense = {
  id: "expense-1",
  amount: 1250,
  label: "Transport",
  spent_on: "2024-06-10",
  created_at: "2024-06-10T09:00:00.000Z",
  updated_at: "2024-06-10T09:00:00.000Z",
  deleted_at: null,
};

describe("sauvegarde", () => {
  it("exporte puis relit toutes les lignes JSON", () => {
    const deletedExpense = {
      ...activeExpense,
      id: "expense-deleted",
      deleted_at: "2024-06-11T09:00:00.000Z",
    };

    expect(parseBackup(createBackup([activeExpense, deletedExpense]))).toEqual([
      activeExpense,
      deletedExpense,
    ]);
  });

  it("refuse un format invalide", () => {
    expect(() => parseBackup('{"formatVersion":2,"expenses":[]}')).toThrow();
    expect(() => parseBackup("{broken")).toThrow();
  });

  it("ajoute le BOM CSV et neutralise les valeurs de formule", () => {
    const csv = createCsv([
      { ...activeExpense, label: "=1+1" },
      {
        ...activeExpense,
        id: "deleted",
        deleted_at: "2024-06-11T00:00:00.000Z",
      },
    ]);

    expect(csv.startsWith("\uFEFF")).toBe(true);
    expect(csv).toContain("'=1+1");
    expect(csv).not.toContain("deleted");
  });
});
