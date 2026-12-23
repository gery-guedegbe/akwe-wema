import { useEffect, useRef, useState } from "react";
import {
  diagnosticRepository,
  type DiagnosticStatus,
} from "../../db/repositories/diagnosticRepository";

export function useDatabaseDiagnostics() {
  const [status, setStatus] = useState<DiagnosticStatus>({ state: "idle" });
  const releaseRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    let disposed = false;

    async function acquireDatabaseLock() {
      if (!("locks" in navigator)) {
        setStatus({
          state: "blocked",
          message:
            "Ce navigateur ne prend pas en charge Web Locks. Utilisez Chrome récent.",
        });
        return;
      }

      await navigator.locks.request(
        "akwe-wema-database",
        { ifAvailable: true },
        async (lock) => {
          if (!lock) {
            if (!disposed) {
              setStatus({
                state: "blocked",
                message:
                  "Akwɛ Wema est déjà ouvert dans un autre onglet. Fermez l’autre onglet puis rechargez.",
              });
            }
            return;
          }

          releaseRef.current = () => {};
          if (!disposed) {
            setStatus({ state: "loading" });
          }

          await new Promise<void>((resolve) => {
            releaseRef.current = resolve;
          });
        },
      );
    }

    void acquireDatabaseLock();

    return () => {
      disposed = true;
      releaseRef.current?.();
    };
  }, []);

  async function openAndCount() {
    setStatus({ state: "loading" });
    try {
      await diagnosticRepository.open();
      const [value, count] = await Promise.all([
        diagnosticRepository.read(),
        diagnosticRepository.count(),
      ]);
      setStatus({ state: "ready", value, count });
    } catch (error) {
      setStatus({
        state: "error",
        message:
          error instanceof Error
            ? error.message
            : "Impossible d'ouvrir la base SQLite.",
      });
    }
  }

  async function write(value: string) {
    setStatus({ state: "loading" });
    try {
      await diagnosticRepository.write(value);
      const [nextValue, count] = await Promise.all([
        diagnosticRepository.read(),
        diagnosticRepository.count(),
      ]);
      setStatus({ state: "ready", value: nextValue, count });
    } catch (error) {
      setStatus({
        state: "error",
        message:
          error instanceof Error
            ? error.message
            : "Impossible d'écrire dans SQLite.",
      });
    }
  }

  return { status, openAndCount, write };
}
