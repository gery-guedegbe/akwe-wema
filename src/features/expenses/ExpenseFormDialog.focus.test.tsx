import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import ExpenseFormDialog from "./ExpenseFormDialog";

afterEach(cleanup);

describe("focus du formulaire de dépense", () => {
  it("place le focus sur le montant à l'ouverture", async () => {
    render(
      <ExpenseFormDialog
        expense={null}
        initialDate="2024-06-10"
        suggestions={[]}
        onClose={vi.fn()}
        onSave={vi.fn().mockResolvedValue(undefined)}
      />,
    );

    await waitFor(() => {
      expect(
        screen.getByRole("spinbutton", { name: "Montant en FCFA" }),
      ).toHaveFocus();
    });
  });
});
