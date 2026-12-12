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
