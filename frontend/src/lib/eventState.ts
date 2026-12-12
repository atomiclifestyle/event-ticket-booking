/** Seat count at or below which an event is shown as "selling fast". */
export const LOW_SEATS_THRESHOLD = 10;

export type Availability =
  | { kind: 'started' }
  | { kind: 'sold_out' }
  | { kind: 'low'; seatsLeft: number }
  | { kind: 'open'; seatsLeft: number };

/** Mirrors the backend rules: an event is closed from its exact start instant, and at zero seats. */
export function getAvailability(
  event: { startsAt: string; seatsAvailable: number },
  now: Date = new Date(),
): Availability {
  if (new Date(event.startsAt).getTime() <= now.getTime()) return { kind: 'started' };
  if (event.seatsAvailable <= 0) return { kind: 'sold_out' };
  if (event.seatsAvailable <= LOW_SEATS_THRESHOLD) return { kind: 'low', seatsLeft: event.seatsAvailable };
  return { kind: 'open', seatsLeft: event.seatsAvailable };
}

export const canBook = (availability: Availability): boolean =>
  availability.kind === 'open' || availability.kind === 'low';
