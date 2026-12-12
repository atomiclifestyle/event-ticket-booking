/**
 * An event counts as started from its exact start instant onwards. Booking and
 * cancellation both depend on this one rule, so it lives in a single place.
 */
export function hasStarted(startsAtIso: string, now: Date): boolean {
  return new Date(startsAtIso).getTime() <= now.getTime();
}
