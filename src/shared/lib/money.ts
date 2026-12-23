export const MIN_AMOUNT = 1;
export const MAX_AMOUNT = 999_999_999;

export function isValidAmount(value: number): boolean {
  return Number.isInteger(value) && value >= MIN_AMOUNT && value <= MAX_AMOUNT;
}

export function formatCfaAmount(amount: number): string {
  return `${new Intl.NumberFormat("fr-FR", {
    maximumFractionDigits: 0,
  }).format(amount)} FCFA`;
}
