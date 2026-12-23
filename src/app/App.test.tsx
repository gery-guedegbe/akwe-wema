import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("écran d’accueil", () => {
  it("affiche le nom de l’application", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Akwɛ Wema" }),
    ).toBeInTheDocument();
  });
});
