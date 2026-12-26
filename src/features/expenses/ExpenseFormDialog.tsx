import { useEffect, useRef, useState, type FormEvent } from "react";
import type { Expense, ExpenseDraft } from "../../db/schemas/expenseSchema";
import { getLocalDateString } from "../../shared/lib/dates";

interface ExpenseFormDialogProps {
  expense: Expense | null;
  initialDate: string;
  suggestions: string[];
  onClose: () => void;
  onSave: (draft: ExpenseDraft) => Promise<void>;
}

export default function ExpenseFormDialog({
  expense,
  initialDate,
  suggestions,
  onClose,
  onSave,
}: ExpenseFormDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const amountInputRef = useRef<HTMLInputElement>(null);
  const [amount, setAmount] = useState("");
  const [label, setLabel] = useState("");
  const [spentOn, setSpentOn] = useState(getLocalDateString(new Date()));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (!dialog.open) dialog.showModal();
    amountInputRef.current?.focus();
    setAmount(expense ? String(expense.amount) : "");
    setLabel(expense?.label ?? "");
    setSpentOn(expense?.spent_on ?? initialDate);
    setError("");
  }, [expense, initialDate]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSaving(true);
    try {
      await onSave({
        amount: Number(amount),
        label,
        spent_on: spentOn,
      });
      dialogRef.current?.close();
      onClose();
    } catch (saveError) {
      setError(
        saveError instanceof Error
          ? saveError.message
          : "Impossible d'enregistrer cette dépense.",
      );
    } finally {
      setSaving(false);
    }
  }

  const matchingSuggestions = suggestions.filter((suggestion) =>
    suggestion
      .toLocaleLowerCase("fr")
      .includes(label.trim().toLocaleLowerCase("fr")),
  );

  return (
    <dialog
      ref={dialogRef}
      className="expense-dialog"
      aria-labelledby="expense-dialog-title"
      onCancel={onClose}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.preventDefault();
          dialogRef.current?.close();
          onClose();
        }
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) onClose();
      }}
    >
      <form className="expense-form" onSubmit={(event) => void submit(event)}>
        <div className="form-heading">
          <div>
            <h2 id="expense-dialog-title">
              {expense ? "Modifier la dépense" : "Nouvelle dépense"}
            </h2>
          </div>
          <button
            type="button"
            className="icon-button close-button"
            aria-label="Fermer"
            onClick={onClose}
          >
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path
                d="m6 6 12 12M18 6 6 18"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <label className="field amount-field">
          <span>Montant</span>
          <div className="amount-input-wrap">
            <input
              ref={amountInputRef}
              aria-label="Montant en FCFA"
              required
              type="number"
              inputMode="numeric"
              min="1"
              max="999999999"
              step="1"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              placeholder="0"
              aria-describedby="amount-currency"
            />
            <span id="amount-currency" aria-hidden="true">
              FCFA
            </span>
          </div>
        </label>

        <label className="field">
          <span>Motif</span>
          <input
            required
            type="text"
            maxLength={120}
            value={label}
            onChange={(event) => setLabel(event.target.value)}
            placeholder="Ex. transport, déjeuner…"
          />
        </label>
        {matchingSuggestions.length > 0 && (
          <div
            className="suggestions"
            role="group"
            aria-label="Motifs déjà utilisés"
          >
            {matchingSuggestions.slice(0, 5).map((suggestion) => (
              <button
                type="button"
                key={suggestion}
                className="suggestion-chip"
                onClick={() => setLabel(suggestion)}
              >
                {suggestion}
              </button>
            ))}
          </div>
        )}

        <label className="field">
          <span>Date</span>
          <input
            required
            type="date"
            max={getLocalDateString(new Date())}
            value={spentOn}
            onChange={(event) => setSpentOn(event.target.value)}
          />
        </label>

        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <button className="primary-button save-button" disabled={saving}>
          {saving
            ? "Enregistrement…"
            : expense
              ? "Enregistrer"
              : "Ajouter au cahier"}
        </button>
      </form>
    </dialog>
  );
}
