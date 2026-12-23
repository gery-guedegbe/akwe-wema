export default function App() {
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
          Vos dépenses, simplement notées et toujours à portée de main.
        </p>
      </section>
    </main>
  );
}
