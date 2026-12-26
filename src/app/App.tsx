import { useEffect, useRef, useState } from "react";
import type { Expense, ExpenseDraft } from "../db/schemas/expenseSchema";
import { expenseRepository } from "../db/repositories/expenseRepository";
import { getLocalDateString, getLocalMonthString } from "../shared/lib/dates";
import ExpenseFormDialog from "../features/expenses/ExpenseFormDialog";
import DayJournal from "../features/expenses/DayJournal";
import { useExpenseBook } from "../features/expenses/useExpenseBook";
import ExpenseHistory from "../features/history/ExpenseHistory";
import PwaControls from "./PwaControls";
import {
  createBackup,
  createCsv,
  downloadFile,
  parseBackup,
} from "../features/backup/backup";

type View = "day" | "history";

function moveMonth(month: string, offset: number): string {
  const [year, monthNumber] = month.split("-").map(Number);
  return getLocalMonthString(new Date(year, monthNumber - 1 + offset, 1));
}

export default function App() {
  const [view, setView] = useState<View>("day");
  const [selectedDay, setSelectedDay] = useState(
    getLocalDateString(new Date()),
  );
  const [selectedMonth, setSelectedMonth] = useState(
    getLocalMonthString(new Date()),
  );
  const [formExpense, setFormExpense] = useState<Expense | null | undefined>(
    undefined,
  );
  const [undoExpense, setUndoExpense] = useState<Expense | null>(null);
  const [appError, setAppError] = useState("");
  const [backupNotice, setBackupNotice] = useState("");
  const [restoreVersion, setRestoreVersion] = useState(0);
  const undoTimer = useRef<number | undefined>(undefined);
  const fileInput = useRef<HTMLInputElement>(null);
  const book = useExpenseBook(selectedDay, selectedMonth);

  useEffect(() => () => window.clearTimeout(undoTimer.current), []);

  function openAddForm() {
    setFormExpense(null);
  }

  function openEditForm(expense: Expense) {
    setFormExpense(expense);
  }

  function changeSelectedDay(day: string) {
    setSelectedDay(day);
    setSelectedMonth(day.slice(0, 7));
  }

  async function saveExpense(draft: ExpenseDraft) {
    setAppError("");
    if (formExpense) {
      await expenseRepository.update(formExpense.id, draft);
    } else {
      await expenseRepository.add(draft);
    }
    book.refresh();
  }

  async function deleteExpense(expense: Expense) {
    setAppError("");
    try {
      await expenseRepository.softDelete(expense.id);
      setUndoExpense(expense);
      window.clearTimeout(undoTimer.current);
      undoTimer.current = window.setTimeout(() => setUndoExpense(null), 5000);
      book.refresh();
    } catch (error) {
      setAppError(
        error instanceof Error
          ? error.message
          : "Impossible de supprimer cette dépense.",
      );
    }
  }

  async function undoDelete() {
    if (!undoExpense) return;
    setAppError("");
    try {
      await expenseRepository.undoDelete(undoExpense.id);
      window.clearTimeout(undoTimer.current);
      setUndoExpense(null);
      book.refresh();
    } catch (error) {
      setAppError(
        error instanceof Error
          ? error.message
          : "Impossible d'annuler la suppression.",
      );
    }
  }

  async function exportData(format: "json" | "csv") {
    setAppError("");
    setBackupNotice("");
    try {
      const expenses = await expenseRepository.listAll();
      const date = getLocalDateString(new Date());
      if (format === "json") {
        downloadFile(
          createBackup(expenses),
          `akwe-wema-${date}.json`,
          "application/json",
        );
      } else {
        downloadFile(
          createCsv(expenses),
          `akwe-wema-${date}.csv`,
          "text/csv;charset=utf-8",
        );
      }
      setBackupNotice("Sauvegarde téléchargée.");
    } catch (error) {
      setAppError(
        error instanceof Error ? error.message : "Export impossible.",
      );
    }
  }

  async function importData(file: File | undefined) {
    if (!file) return;
    setAppError("");
    setBackupNotice("");
    try {
      const expenses = parseBackup(await file.text());
      await expenseRepository.restore(expenses);
      setRestoreVersion((version) => version + 1);
      book.refresh();
      setBackupNotice(`${expenses.length} dépense(s) restaurée(s).`);
    } catch (error) {
      setAppError(
        error instanceof Error
          ? error.message
          : "Fichier de sauvegarde invalide.",
      );
    } finally {
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  return (
    <div className="app-shell">
      <header className="app-header">
        <button type="button" className="brand" onClick={() => setView("day")}>
          <span className="brand-mark" aria-hidden="true">
            ɛ
          </span>
          <span>
            Akwɛ <strong>Wema</strong>
          </span>
        </button>
        <details className="backup-menu">
          <summary className="quiet-button">Sauvegarde</summary>
          <div className="backup-options">
            <button type="button" onClick={() => void exportData("json")}>
              Télécharger JSON
            </button>
            <button type="button" onClick={() => void exportData("csv")}>
              Télécharger CSV
            </button>
            <button type="button" onClick={() => fileInput.current?.click()}>
              Restaurer un fichier
            </button>
            <input
              ref={fileInput}
              className="visually-hidden"
              type="file"
              accept=".json,application/json"
              aria-label="Choisir une sauvegarde JSON"
              onChange={(event) => void importData(event.target.files?.[0])}
            />
          </div>
        </details>
      </header>

      <nav className="view-tabs" aria-label="Pages du carnet">
        <button
          type="button"
          className={view === "day" ? "view-tab active" : "view-tab"}
          aria-current={view === "day" ? "page" : undefined}
          onClick={() => setView("day")}
        >
          Aujourd’hui
        </button>
        <button
          type="button"
          className={view === "history" ? "view-tab active" : "view-tab"}
          aria-current={view === "history" ? "page" : undefined}
          onClick={() => setView("history")}
        >
          Historique
        </button>
      </nav>

      <PwaControls />

      <main className="app-main">
        {book.state.kind === "blocked" && (
          <p className="notice error-notice" role="alert">
            {book.state.message}
          </p>
        )}
        {book.state.kind === "error" && (
          <p className="notice error-notice" role="alert">
            {book.state.message}
          </p>
        )}
        {book.state.kind === "loading" && (
          <p className="loading-note" role="status">
            Ouverture du cahier…
          </p>
        )}
        {book.state.kind === "ready" && view === "day" && (
          <DayJournal
            selectedDay={selectedDay}
            today={book.today}
            expenses={book.dayExpenses}
            total={book.dayTotal}
            keyVersion={restoreVersion}
            onChangeDay={changeSelectedDay}
            onAdd={openAddForm}
            onEdit={openEditForm}
            onDelete={(item) => void deleteExpense(item)}
          />
        )}

        {book.state.kind === "ready" && view === "history" && (
          <ExpenseHistory
            month={selectedMonth}
            expenses={book.monthExpenses}
            total={book.monthTotal}
            onChangeMonth={(offset) =>
              setSelectedMonth((month) => moveMonth(month, offset))
            }
            onEdit={openEditForm}
            onDelete={(item) => void deleteExpense(item)}
          />
        )}

        {appError && (
          <p className="notice error-notice" role="alert">
            {appError}
          </p>
        )}
        {backupNotice && (
          <p className="notice success-notice" role="status">
            {backupNotice}
          </p>
        )}
      </main>

      {book.state.kind === "ready" && (
        <button
          type="button"
          className="add-fab"
          aria-label="Ajouter une dépense"
          onClick={openAddForm}
        >
          <span aria-hidden="true">+</span>
          <span>Ajouter</span>
        </button>
      )}

      {undoExpense && (
        <div className="undo-toast" role="status">
          <span>Dépense supprimée</span>
          <button type="button" onClick={() => void undoDelete()}>
            Annuler
          </button>
        </div>
      )}

      {formExpense !== undefined && (
        <ExpenseFormDialog
          expense={formExpense}
          initialDate={selectedDay}
          suggestions={book.frequentLabels}
          onClose={() => setFormExpense(undefined)}
          onSave={saveExpense}
        />
      )}
    </div>
  );
}
