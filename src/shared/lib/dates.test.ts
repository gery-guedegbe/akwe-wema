import { describe, expect, it } from "vitest";
import {
  getLocalDateString,
  getLocalMonthString,
  isFutureLocalDate,
  isValidLocalDate,
} from "./dates";

describe("utilitaires de dates locales", () => {
  it("conserve la date locale juste après minuit", () => {
    const justAfterMidnight = new Date(2026, 11, 24, 0, 0, 1);

    expect(getLocalDateString(justAfterMidnight)).toBe("2026-12-24");
  });

  it("conserve le mois local", () => {
    expect(getLocalMonthString(new Date(2026, 0, 31, 23, 59))).toBe("2026-01");
  });

  it("valide les dates calendrier réelles", () => {
    expect(isValidLocalDate("2024-02-29")).toBe(true);
    expect(isValidLocalDate("2025-02-29")).toBe(false);
  });

  it("refuse une date future", () => {
    expect(isFutureLocalDate("2027-01-01", new Date(2026, 11, 24, 12))).toBe(
      true,
    );
  });
});
