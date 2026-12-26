import { useCallback, useEffect, useState } from "react";
import {
  expenseRepository,
  type ExpenseTotal,
} from "../../db/repositories/expenseRepository";
import type { Expense } from "../../db/schemas/expenseSchema";
import {
  getLocalDateString,
  getLocalMonthString,
} from "../../shared/lib/dates";

export type BookState =
  | { kind: "loading" }
  | { kind: "ready" }
  | { kind: "blocked"; message: string }
  | { kind: "error"; message: string };

const emptyTotal: ExpenseTotal = { total: 0, count: 0 };

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error ? error.message : fallback;
}

export function useExpenseBook(selectedDay: string, selectedMonth: string) {
  const [state, setState] = useState<BookState>({ kind: "loading" });
  const [databaseReady, setDatabaseReady] = useState(false);
  const [dayExpenses, setDayExpenses] = useState<Expense[]>([]);
  const [dayTotal, setDayTotal] = useState(emptyTotal);
  const [monthExpenses, setMonthExpenses] = useState<Expense[]>([]);
  const [monthTotal, setMonthTotal] = useState(emptyTotal);
  const [frequentLabels, setFrequentLabels] = useState<string[]>([]);
  const [refreshVersion, setRefreshVersion] = useState(0);
  const refresh = useCallback(
    () => setRefreshVersion((value) => value + 1),
    [],
  );

  useEffect(() => {
    let disposed = false;
    let releaseLock: (() => void) | undefined;

    async function acquireLock() {
      if (!("locks" in navigator)) {
        setState({
          kind: "blocked",
          message:
            "Utilisez une version récente de Chrome pour ouvrir le carnet.",
        });
        return;
      }

      try {
        await navigator.locks.request(
          "akwe-wema-database",
          { ifAvailable: true },
          async (lock) => {
            if (!lock) {
              if (!disposed) {
                setState({
                  kind: "blocked",
                  message: "Le carnet est déjà ouvert dans un autre onglet.",
                });
              }
              return;
            }

            try {
              if (disposed) return;
              await expenseRepository.open();
              if (disposed) return;
              setDatabaseReady(true);
              await new Promise<void>((resolve) => {
                const release = () => resolve();
                releaseLock = release;
                if (disposed) release();
              });
            } catch (error) {
              if (!disposed) {
                setState({
                  kind: "error",
                  message: getErrorMessage(
                    error,
                    "Impossible d'ouvrir la base.",
                  ),
                });
              }
            }
          },
        );
      } catch (error) {
        if (!disposed) {
          setState({
            kind: "error",
            message: getErrorMessage(error, "Impossible de réserver la base."),
          });
        }
      }
    }

    const acquisitionTimer = window.setTimeout(() => {
      void acquireLock();
    }, 0);

    return () => {
      disposed = true;
      window.clearTimeout(acquisitionTimer);
      releaseLock?.();
    };
  }, []);

  useEffect(() => {
    if (!databaseReady) {
      return;
    }

    let disposed = false;
    async function load() {
      setState({ kind: "loading" });
      try {
        const [daily, dailyTotal, monthly, monthlyTotal, labels] =
          await Promise.all([
            expenseRepository.listByDay(selectedDay),
            expenseRepository.totalByDay(selectedDay),
            expenseRepository.listByMonth(selectedMonth),
            expenseRepository.totalByMonth(selectedMonth),
            expenseRepository.frequentLabels(),
          ]);

        if (!disposed) {
          setDayExpenses(daily);
          setDayTotal(dailyTotal);
          setMonthExpenses(monthly);
          setMonthTotal(monthlyTotal);
          setFrequentLabels(labels);
          setState({ kind: "ready" });
        }
      } catch (error) {
        if (!disposed) {
          setState({
            kind: "error",
            message: getErrorMessage(
              error,
              "Impossible de charger les dépenses.",
            ),
          });
        }
      }
    }

    void load();
    return () => {
      disposed = true;
    };
  }, [databaseReady, selectedDay, selectedMonth, refreshVersion]);

  return {
    state,
    dayExpenses,
    dayTotal,
    monthExpenses,
    monthTotal,
    frequentLabels,
    refresh,
    today: getLocalDateString(new Date()),
    currentMonth: getLocalMonthString(new Date()),
  };
}
