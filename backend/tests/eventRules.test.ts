import { describe, expect, it } from 'vitest';
import { hasStarted } from '../src/domain/eventRules.js';
import { roundMoney } from '../src/domain/money.js';

describe('hasStarted', () => {
  const startsAt = '2030-01-02T18:00:00.000Z';

  it('is false before the start instant', () => {
    expect(hasStarted(startsAt, new Date('2030-01-02T17:59:59.999Z'))).toBe(false);
  });

  it('is true at the exact start instant', () => {
    expect(hasStarted(startsAt, new Date(startsAt))).toBe(true);
  });

  it('is true afterwards', () => {
    expect(hasStarted(startsAt, new Date('2030-01-03T00:00:00Z'))).toBe(true);
  });
});

describe('roundMoney', () => {
  it.each([
    [19.99 * 3, 59.97],
    [0.1 + 0.2, 0.3],
    [1.005, 1.01],
    [50 * 2, 100],
  ])('rounds %f to %f', (input, expected) => {
    expect(roundMoney(input)).toBe(expected);
  });
});
