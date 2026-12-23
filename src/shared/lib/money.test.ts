import { describe, expect, it } from "vitest";
import { formatCfaAmount, isValidAmount } from "./money";

describe("utilitaires monétaires", () => {
  it("accepte uniquement des montants entiers dans les limites", () => {
    expect(isValidAmount(1)).toBe(true);
    expect(isValidAmount(999_999_999)).toBe(true);
    expect(isValidAmount(0)).toBe(false);
    expect(isValidAmount(1.5)).toBe(false);
  });

  it("formate en FCFA", () => {
    expect(formatCfaAmount(1500)).toContain("FCFA");
  });
});
