/** Rounds to 2 decimal places so totals such as 19.99 * 3 do not carry float noise. */
export const roundMoney = (amount: number): number => Math.round((amount + Number.EPSILON) * 100) / 100;
