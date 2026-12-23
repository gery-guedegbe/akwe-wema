import { databaseClient } from "../client";

export type DiagnosticStatus =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "ready"; value: string | null; count: number }
  | { state: "blocked"; message: string }
  | { state: "error"; message: string };

export const diagnosticRepository = {
  async open(): Promise<string> {
    const response = await databaseClient.request({ type: "open" });
    if (!response.ok) {
      throw new Error(response.error);
    }
    return "Base SQLite ouverte";
  },

  async write(value: string): Promise<void> {
    const response = await databaseClient.request({ type: "write", value });
    if (!response.ok) {
      throw new Error(response.error);
    }
  },

  async read(): Promise<string | null> {
    const response = await databaseClient.request({ type: "read" });
    if (!response.ok) {
      throw new Error(response.error);
    }
    if (response.type !== "read") {
      throw new Error("Réponse SQLite inattendue.");
    }
    return response.value;
  },

  async count(): Promise<number> {
    const response = await databaseClient.request({ type: "count" });
    if (!response.ok) {
      throw new Error(response.error);
    }
    if (response.type !== "count") {
      throw new Error("Réponse SQLite inattendue.");
    }
    return response.value;
  },
};
