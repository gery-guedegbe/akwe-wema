import { z } from "zod";
import { expenseSchema, type Expense } from "../../db/schemas/expenseSchema";

const backupSchema = z.object({
  formatVersion: z.literal(1),
  exportedAt: z.string().datetime(),
  expenses: z.array(expenseSchema),
});

export function createBackup(expenses: Expense[]): string {
  return JSON.stringify(
    {
      formatVersion: 1,
      exportedAt: new Date().toISOString(),
      expenses: expenses.map((expense) => expenseSchema.parse(expense)),
    },
    null,
    2,
  );
}

export function parseBackup(contents: string): Expense[] {
  const parsedJson: unknown = JSON.parse(contents);
  return backupSchema.parse(parsedJson).expenses;
}

function csvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

export function createCsv(expenses: Expense[]): string {
  const rows = [
    ["Date", "Montant (FCFA)", "Motif"],
    ...expenses
      .filter((expense) => expense.deleted_at === null)
      .map((expense) => [
        expense.spent_on,
        String(expense.amount),
        /^[=+\-@]/.test(expense.label) ? `'${expense.label}` : expense.label,
      ]),
  ];

  return `\uFEFF${rows.map((row) => row.map(csvCell).join(",")).join("\r\n")}`;
}

export function downloadFile(
  contents: string,
  filename: string,
  type: string,
): void {
  const blob = new Blob([contents], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");

  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
