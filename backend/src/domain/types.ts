export type Role = 'user' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: Role;
}

/** A user together with the stored password hash. Never leaves the service layer. */
export interface UserWithHash extends User {
  passwordHash: string;
}

export interface Event {
  id: number;
  /** Human-friendly unique identifier, stored upper-case (e.g. "EVT-001"). */
  code: string;
  name: string;
  venue: string;
  category: string;
  /** ISO-8601 UTC timestamp. */
  startsAt: string;
  price: number;
  seatsAvailable: number;
}

export type NewEvent = Omit<Event, 'id'>;

/** Optional criteria for searching upcoming events. All provided criteria must match. */
export interface EventSearchFilter {
  name?: string;
  venue?: string;
  category?: string;
  /** Inclusive lower bound on startsAt (ISO-8601 UTC). */
  from?: string;
  /** Inclusive upper bound on startsAt (ISO-8601 UTC). */
  to?: string;
  minPrice?: number;
  maxPrice?: number;
}

export type BookingStatus = 'confirmed' | 'cancelled';

/** The slice of an event that is useful to show next to a booking. */
export interface BookingEventSummary {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: string;
  startsAt: string;
}

/** A booking exactly as stored, joined with a summary of its event. */
export interface BookingRecord {
  id: number;
  userId: number;
  eventId: number;
  tickets: number;
  /** Event price at the moment of booking; later price changes do not affect it. */
  pricePerTicket: number;
  totalPrice: number;
  /** ISO-8601 UTC. */
  bookedAt: string;
  status: BookingStatus;
  cancelledAt: string | null;
  event: BookingEventSummary;
}

/** A booking as exposed by the API. */
export interface Booking extends BookingRecord {
  /** True when the booking is confirmed and its event has not started yet. */
  cancellable: boolean;
}
