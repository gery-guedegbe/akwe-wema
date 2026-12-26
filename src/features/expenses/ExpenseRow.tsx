import type { Expense } from "../../db/schemas/expenseSchema";
import { formatCfaAmount } from "../../shared/lib/money";

interface ExpenseRowProps {
  expense: Expense;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

export default function ExpenseRow({
  expense,
  onEdit,
  onDelete,
}: ExpenseRowProps) {
  return (
    <li className="expense-row">
      <span className="expense-marker" aria-hidden="true" />
      <button
        type="button"
        className="expense-description"
        onClick={() => onEdit(expense)}
        aria-label={`Modifier ${expense.label}, ${formatCfaAmount(expense.amount)}`}
      >
        <span className="expense-label">{expense.label}</span>
        <span className="expense-time">
          {new Date(expense.created_at).toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </button>
      <span className="expense-amount">{formatCfaAmount(expense.amount)}</span>
      <button
        type="button"
        className="icon-button row-delete"
        aria-label={`Supprimer ${expense.label}`}
        onClick={() => onDelete(expense)}
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          focusable="false"
        >
          <path
            d="M4.5 7h15M10 10v7m4-7v7M6.5 7l.8 13h9.4l.8-13M9 7V4h6v3"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </li>
  );
}
