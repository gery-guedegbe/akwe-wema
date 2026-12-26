import { z } from "zod";
import { isFutureLocalDate, isValidLocalDate } from "../../shared/lib/dates";
import { MAX_AMOUNT, MIN_AMOUNT } from "../../shared/lib/money";

export const expenseDraftSchema = z
  .object({
    amount: z.number().int().min(MIN_AMOUNT).max(MAX_AMOUNT),
    label: z
      .string()
      .transform((value) => value.trim())
      .pipe(z.string().min(1).max(120)),
    spent_on: z.string().refine(isValidLocalDate, "Date locale invalide"),
  })
  .refine(
    (draft) => !isFutureLocalDate(draft.spent_on),
    "La date ne peut pas être dans le futur",
  );

export const expenseSchema = z
  .object({
    id: z.string().min(1),
    amount: z.number().int().min(MIN_AMOUNT).max(MAX_AMOUNT),
    label: z
      .string()
      .transform((value) => value.trim())
      .pipe(z.string().min(1).max(120)),
    spent_on: z.string().refine(isValidLocalDate, "Date locale invalide"),
    created_at: z.string().datetime(),
    updated_at: z.string().datetime(),
    deleted_at: z.string().datetime().nullable(),
  })
  .refine(
    (expense) => !isFutureLocalDate(expense.spent_on),
    "La date ne peut pas être dans le futur",
  );

export type ExpenseDraft = z.infer<typeof expenseDraftSchema>;
export type Expense = z.infer<typeof expenseSchema>;
