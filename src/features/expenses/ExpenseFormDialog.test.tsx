import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import ExpenseFormDialog from "./ExpenseFormDialog";

afterEach(cleanup);

describe("formulaire de dépense", () => {
  it("sélectionne un motif fréquent puis enregistre les champs", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <ExpenseFormDialog
        expense={null}
        initialDate="2024-06-10"
        suggestions={["Transport", "Déjeuner"]}
        onClose={onClose}
        onSave={onSave}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Transport" }));
    await user.type(
      screen.getByRole("spinbutton", { name: "Montant en FCFA" }),
      "1500",
    );
    await user.click(screen.getByRole("button", { name: "Ajouter au cahier" }));

    await waitFor(() => {
      expect(onSave).toHaveBeenCalledWith({
        amount: 1500,
        label: "Transport",
        spent_on: "2024-06-10",
      });
    });
    expect(onClose).toHaveBeenCalledOnce();
  });

  it("refuse de soumettre un montant manquant", async () => {
    const user = userEvent.setup();
    const onSave = vi.fn().mockResolvedValue(undefined);
    render(
      <ExpenseFormDialog
        expense={null}
        initialDate="2024-06-10"
        suggestions={[]}
        onClose={vi.fn()}
        onSave={onSave}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Ajouter au cahier" }));

    expect(onSave).not.toHaveBeenCalled();
  });
});
