import type { Expense } from "../../db/schemas/expenseSchema";
import type { ExpenseTotal } from "../../db/repositories/expenseRepository";
import { formatCfaAmount } from "../../shared/lib/money";
import ExpenseRow from "../expenses/ExpenseRow";

interface ExpenseHistoryProps {
  month: string;
  expenses: Expense[];
  total: ExpenseTotal;
  onChangeMonth: (offset: number) => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

function monthTitle(month: string): string {
  const [year, monthNumber] = month.split("-").map(Number);
  return new Date(year, monthNumber - 1, 1).toLocaleDateString("fr-FR", {
    month: "long",
    year: "numeric",
  });
}

function dayTitle(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export default function ExpenseHistory({
  month,
  expenses,
  total,
  onChangeMonth,
  onEdit,
  onDelete,
}: ExpenseHistoryProps) {
  const days = new Map<string, Expense[]>();
  for (const expense of expenses) {
    const expensesOfDay = days.get(expense.spent_on) ?? [];
    expensesOfDay.push(expense);
    days.set(expense.spent_on, expensesOfDay);
  }

  return (
    <section aria-labelledby="history-title" className="history-section">
      <div className="month-heading">
        <div>
          <p className="section-eyebrow">Votre carnet</p>
          <h1 id="history-title">Historique</h1>
        </div>
        <div className="month-control" aria-label="Choisir le mois">
          <button
            type="button"
            className="icon-button"
            aria-label="Mois précédent"
            onClick={() => onChangeMonth(-1)}
          >
            ‹
          </button>
          <span>{monthTitle(month)}</span>
          <button
            type="button"
            className="icon-button"
            aria-label="Mois suivant"
            onClick={() => onChangeMonth(1)}
          >
            ›
          </button>
        </div>
      </div>

      <div className="month-total">
        <span>
          {total.count} dépense{total.count === 1 ? "" : "s"}
        </span>
        <strong>{formatCfaAmount(total.total)}</strong>
      </div>

      {days.size === 0 ? (
        <p className="empty-note">Aucune dépense pour ce mois.</p>
      ) : (
        <div className="history-days">
          {[...days.entries()].reverse().map(([day, dayExpenses]) => {
            const dayTotal = dayExpenses.reduce(
              (sum, expense) => sum + expense.amount,
              0,
            );
            return (
              <details className="history-day" key={day}>
                <summary>
                  <span>{dayTitle(day)}</span>
                  <span className="history-day-total">
                    {formatCfaAmount(dayTotal)}
                  </span>
                </summary>
                <ul className="expense-list">
                  {dayExpenses.map((expense) => (
                    <ExpenseRow
                      key={expense.id}
                      expense={expense}
                      onEdit={onEdit}
                      onDelete={onDelete}
                    />
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      )}
    </section>
  );
}
