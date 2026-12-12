import type { Database } from 'better-sqlite3';
import type { Event, NewEvent } from '../domain/types.js';

interface EventRow {
  id: number;
  code: string;
  name: string;
  venue: string;
  category: string;
  starts_at: string;
  price: number;
  seats_available: number;
}

const toEvent = (row: EventRow): Event => ({
  id: row.id,
  code: row.code,
  name: row.name,
  venue: row.venue,
  category: row.category,
  startsAt: row.starts_at,
  price: row.price,
  seatsAvailable: row.seats_available,
});

/** Persistence for events. */
export class EventRepository {
  constructor(private readonly db: Database) {}

  create(event: NewEvent): Event {
    const result = this.db
      .prepare(
        `INSERT INTO events (code, name, venue, category, starts_at, price, seats_available)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(event.code, event.name, event.venue, event.category, event.startsAt, event.price, event.seatsAvailable);
    return { id: Number(result.lastInsertRowid), ...event };
  }

  findById(id: number): Event | undefined {
    const row = this.db.prepare('SELECT * FROM events WHERE id = ?').get(id) as EventRow | undefined;
    return row && toEvent(row);
  }

  findByCode(code: string): Event | undefined {
    const row = this.db.prepare('SELECT * FROM events WHERE code = ?').get(code) as EventRow | undefined;
    return row && toEvent(row);
  }

  /** Events that have not started yet, soonest first. `nowIso` is an ISO-8601 UTC timestamp. */
  findUpcoming(nowIso: string): Event[] {
    const rows = this.db
      .prepare('SELECT * FROM events WHERE starts_at > ? ORDER BY starts_at ASC, id ASC')
      .all(nowIso) as EventRow[];
    return rows.map(toEvent);
  }
}
