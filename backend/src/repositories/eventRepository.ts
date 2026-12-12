import type { Database } from 'better-sqlite3';
import type { Event, EventSearchFilter, NewEvent } from '../domain/types.js';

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

  /** Upcoming events matching every provided criterion, soonest first. */
  search(filter: EventSearchFilter, nowIso: string): Event[] {
    const conditions = ['starts_at > @now'];
    const params: Record<string, string | number> = { now: nowIso };
    // LIKE wildcards in user input are escaped so "%" or "_" match literally.
    const contains = (value: string) => `%${value.replace(/[\\%_]/g, '\\$&')}%`;

    if (filter.name !== undefined) {
      conditions.push("name LIKE @name ESCAPE '\\'");
      params.name = contains(filter.name);
    }
    if (filter.venue !== undefined) {
      conditions.push("venue LIKE @venue ESCAPE '\\'");
      params.venue = contains(filter.venue);
    }
    if (filter.category !== undefined) {
      conditions.push('category = @category');
      params.category = filter.category;
    }
    if (filter.from !== undefined) {
      conditions.push('starts_at >= @from');
      params.from = filter.from;
    }
    if (filter.to !== undefined) {
      conditions.push('starts_at <= @to');
      params.to = filter.to;
    }
    if (filter.minPrice !== undefined) {
      conditions.push('price >= @minPrice');
      params.minPrice = filter.minPrice;
    }
    if (filter.maxPrice !== undefined) {
      conditions.push('price <= @maxPrice');
      params.maxPrice = filter.maxPrice;
    }

    const rows = this.db
      .prepare(`SELECT * FROM events WHERE ${conditions.join(' AND ')} ORDER BY starts_at ASC, id ASC`)
      .all(params) as EventRow[];
    return rows.map(toEvent);
  }
}
