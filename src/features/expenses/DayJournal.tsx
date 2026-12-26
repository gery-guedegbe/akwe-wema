import type { Expense } from "../../db/schemas/expenseSchema";
import type { ExpenseTotal } from "../../db/repositories/expenseRepository";
import { getLocalDateString } from "../../shared/lib/dates";
import { formatCfaAmount } from "../../shared/lib/money";
import ExpenseRow from "./ExpenseRow";

interface DayJournalProps {
  selectedDay: string;
  today: string;
  expenses: Expense[];
  total: ExpenseTotal;
  keyVersion: number;
  onChangeDay: (day: string) => void;
  onAdd: () => void;
  onEdit: (expense: Expense) => void;
  onDelete: (expense: Expense) => void;
}

function formatDay(day: string): string {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date).toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

export default function DayJournal({
  selectedDay,
  today,
  expenses,
  total,
  keyVersion,
  onChangeDay,
  onAdd,
  onEdit,
  onDelete,
}: DayJournalProps) {
  const dayLabel = formatDay(selectedDay);
  const isToday = selectedDay === today;

  function changeDay(offset: number) {
    const [year, month, day] = selectedDay.split("-").map(Number);
    onChangeDay(getLocalDateString(new Date(year, month - 1, day + offset)));
  }

  return (
    <section aria-labelledby="day-title" className="day-section">
      <div className="day-heading">
        <div>
          <p className="section-eyebrow">Votre journée</p>
          <h1 id="day-title">{isToday ? "Aujourd’hui" : dayLabel}</h1>
          {isToday && <p className="day-date">{dayLabel}</p>}
        </div>
        <div className="day-control" aria-label="Choisir la journée">
          {!isToday && (
            <button
              type="button"
              className="today-jump"
              onClick={() => onChangeDay(today)}
            >
              Aujourd’hui
            </button>
          )}
          <button
            type="button"
            className="icon-button"
            aria-label="Jour précédent"
            onClick={() => changeDay(-1)}
          >
            ‹
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Jour suivant"
            disabled={selectedDay >= today}
            onClick={() => changeDay(1)}
          >
            ›
          </button>
        </div>
      </div>

      <div className="daily-total">
        <span className="total-label">
          {isToday ? "Dépensé aujourd’hui" : "Total de la journée"}
        </span>
        <strong>{formatCfaAmount(total.total)}</strong>
        <span className="total-count">
          {total.count} dépense{total.count === 1 ? "" : "s"}
        </span>
        <span className="total-sun" aria-hidden="true">
          ●
        </span>
      </div>

      <div className="list-heading">
        <h2>Dans le cahier</h2>
        <span>{expenses.length > 0 ? "La plus récente en bas" : ""}</span>
      </div>

      {expenses.length === 0 ? (
        <div className="empty-state">
          <p className="empty-title">La page est encore vide.</p>
          <p>Notez votre première dépense de la journée.</p>
          <button type="button" className="primary-button" onClick={onAdd}>
            Ajouter une dépense
          </button>
        </div>
      ) : (
        <ul className="expense-list daily-list">
          {expenses.map((expense) => (
            <ExpenseRow
              key={`${keyVersion}-${expense.id}`}
              expense={expense}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </ul>
      )}
    </section>
  );
}
