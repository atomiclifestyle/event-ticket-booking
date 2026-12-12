import { describe, expect, it } from 'vitest';
import { canBook, getAvailability, LOW_SEATS_THRESHOLD } from './eventState';

const now = new Date('2030-01-01T10:00:00Z');
const event = (overrides = {}) => ({ startsAt: '2030-01-02T10:00:00Z', seatsAvailable: 50, ...overrides });

describe('getAvailability', () => {
  it('is open with plenty of seats', () => {
    expect(getAvailability(event(), now)).toEqual({ kind: 'open', seatsLeft: 50 });
  });

  it('flags a low-seat warning at the threshold', () => {
    expect(getAvailability(event({ seatsAvailable: LOW_SEATS_THRESHOLD }), now)).toEqual({
      kind: 'low',
      seatsLeft: LOW_SEATS_THRESHOLD,
    });
  });

  it('is sold out with zero seats', () => {
    expect(getAvailability(event({ seatsAvailable: 0 }), now)).toEqual({ kind: 'sold_out' });
  });

  it('is started once the start time has passed, even with seats left', () => {
    expect(getAvailability(event({ startsAt: '2030-01-01T09:59:59Z' }), now)).toEqual({ kind: 'started' });
  });

  it('treats the exact start instant as started', () => {
    expect(getAvailability(event({ startsAt: now.toISOString() }), now)).toEqual({ kind: 'started' });
  });

  it('reports started before sold out when both apply', () => {
    expect(getAvailability(event({ startsAt: '2029-01-01T00:00:00Z', seatsAvailable: 0 }), now)).toEqual({
      kind: 'started',
    });
  });
});

describe('canBook', () => {
  it.each([
    [{ kind: 'open', seatsLeft: 5 } as const, true],
    [{ kind: 'low', seatsLeft: 2 } as const, true],
    [{ kind: 'sold_out' } as const, false],
    [{ kind: 'started' } as const, false],
  ])('%j -> %s', (availability, expected) => {
    expect(canBook(availability)).toBe(expected);
  });
});
