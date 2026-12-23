import { describe, expect, it } from "vitest";
import { expenseDraftSchema, expenseSchema } from "./expenseSchema";

describe("schémas de dépenses", () => {
  it("normalise les espaces du motif", () => {
    const parsed = expenseDraftSchema.parse({
      amount: 1500,
      label: "  Transport  ",
      spent_on: "2026-12-23",
    });

    expect(parsed.label).toBe("Transport");
  });

  it("refuse les motifs vides, montants invalides et dates futures", () => {
    expect(() =>
      expenseDraftSchema.parse({
        amount: 0,
        label: " ",
        spent_on: "2026-12-23",
      }),
    ).toThrow();

    expect(() =>
      expenseDraftSchema.parse({
        amount: 100,
        label: "Courses",
        spent_on: "2099-01-01",
      }),
    ).toThrow();
  });

  it("valide une ligne restaurée supprimée", () => {
    const expense = expenseSchema.parse({
      id: "expense-1",
      amount: 500,
      label: "Pain",
      spent_on: "2026-12-23",
      created_at: "2026-12-23T09:00:00.000Z",
      updated_at: "2026-12-23T09:05:00.000Z",
      deleted_at: "2026-12-23T09:10:00.000Z",
    });

    expect(expense.deleted_at).not.toBeNull();
  });
});
