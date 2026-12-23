import { useState } from "react";
import { useDatabaseDiagnostics } from "../features/diagnostics/useDatabaseDiagnostics";

export default function App() {
  const { status, openAndCount, write } = useDatabaseDiagnostics();
  const [value, setValue] = useState("");

  return (
    <main className="flex min-h-screen items-center justify-center px-5 py-10">
      <section
        aria-labelledby="app-title"
        className="w-full max-w-lg rounded-3xl border border-[var(--line)] bg-[var(--surface)] p-8 shadow-xl sm:p-10"
      >
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.18em] text-[var(--accent)]">
          Carnet de dépenses
        </p>
        <h1
          id="app-title"
          className="text-3xl font-semibold tracking-tight sm:text-4xl"
        >
          Akwɛ Wema
        </h1>
        <p className="mt-4 max-w-sm text-base leading-7 text-[var(--muted)]">
          Preuve technique SQLite temporaire.
        </p>
        {status.state === "blocked" && (
          <p
            role="alert"
            className="mt-6 text-sm font-medium text-[var(--accent)]"
          >
            {status.message}
          </p>
        )}
        {status.state === "error" && (
          <p role="alert" className="mt-6 text-sm text-red-700">
            {status.message}
          </p>
        )}
        {status.state === "ready" && (
          <dl className="mt-6 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-[var(--line)] p-3">
              <dt className="text-sm text-[var(--muted)]">Valeur relue</dt>
              <dd className="mt-1 font-semibold">{status.value ?? "aucune"}</dd>
            </div>
            <div className="rounded-xl border border-[var(--line)] p-3">
              <dt className="text-sm text-[var(--muted)]">Nombre de lignes</dt>
              <dd className="mt-1 font-semibold">{status.count}</dd>
            </div>
          </dl>
        )}
        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            className="min-h-11 rounded-xl bg-[var(--accent)] px-4 py-3 font-semibold text-white"
            onClick={() => void openAndCount()}
            disabled={status.state === "loading" || status.state === "blocked"}
          >
            Ouvrir et compter
          </button>
          <label className="flex flex-col gap-2 text-sm font-medium">
            Valeur de test
            <input
              className="min-h-11 rounded-xl border border-[var(--line)] bg-[var(--surface)] px-3"
              value={value}
              onChange={(event) => setValue(event.target.value)}
            />
          </label>
          <button
            type="button"
            className="min-h-11 rounded-xl border border-[var(--accent)] px-4 py-3 font-semibold"
            onClick={() => void write(value)}
            disabled={
              status.state === "loading" ||
              status.state === "blocked" ||
              value.length === 0
            }
          >
            Écrire puis relire
          </button>
        </div>
      </section>
    </main>
  );
}
