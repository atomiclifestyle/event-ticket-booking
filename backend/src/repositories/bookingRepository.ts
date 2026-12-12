import type { Database } from 'better-sqlite3';
import type { BookingRecord, BookingStatus } from '../domain/types.js';

interface BookingRow {
  id: number;
  user_id: number;
  event_id: number;
  tickets: number;
  price_per_ticket: number;
  total_price: number;
  booked_at: string;
  status: BookingStatus;
  cancelled_at: string | null;
  event_code: string;
  event_name: string;
  event_venue: string;
  event_category: string;
  event_starts_at: string;
}

const SELECT_WITH_EVENT = `
  SELECT b.*, e.code AS event_code, e.name AS event_name, e.venue AS event_venue,
         e.category AS event_category, e.starts_at AS event_starts_at
  FROM bookings b
  JOIN events e ON e.id = b.event_id`;

const toBooking = (row: BookingRow): BookingRecord => ({
  id: row.id,
  userId: row.user_id,
  eventId: row.event_id,
  tickets: row.tickets,
  pricePerTicket: row.price_per_ticket,
  totalPrice: row.total_price,
  bookedAt: row.booked_at,
  status: row.status,
  cancelledAt: row.cancelled_at,
  event: {
    id: row.event_id,
    code: row.event_code,
    name: row.event_name,
    venue: row.event_venue,
    category: row.event_category,
    startsAt: row.event_starts_at,
  },
});

export interface NewBooking {
  userId: number;
  eventId: number;
  tickets: number;
  pricePerTicket: number;
  totalPrice: number;
  bookedAt: string;
}

/** Persistence for bookings. Bookings are always read together with a summary of their event. */
export class BookingRepository {
  constructor(private readonly db: Database) {}

  create(booking: NewBooking): BookingRecord {
    const result = this.db
      .prepare(
        `INSERT INTO bookings (user_id, event_id, tickets, price_per_ticket, total_price, booked_at, status)
         VALUES (?, ?, ?, ?, ?, ?, 'confirmed')`,
      )
      .run(booking.userId, booking.eventId, booking.tickets, booking.pricePerTicket, booking.totalPrice, booking.bookedAt);
    return this.findById(Number(result.lastInsertRowid)) as BookingRecord;
  }

  findById(id: number): BookingRecord | undefined {
    const row = this.db.prepare(`${SELECT_WITH_EVENT} WHERE b.id = ?`).get(id) as BookingRow | undefined;
    return row && toBooking(row);
  }

  /** The user's bookings, newest first (cancelled ones included). */
  findByUser(userId: number): BookingRecord[] {
    const rows = this.db
      .prepare(`${SELECT_WITH_EVENT} WHERE b.user_id = ? ORDER BY b.booked_at DESC, b.id DESC`)
      .all(userId) as BookingRow[];
    return rows.map(toBooking);
  }

  markCancelled(id: number, cancelledAtIso: string): void {
    this.db
      .prepare("UPDATE bookings SET status = 'cancelled', cancelled_at = ? WHERE id = ?")
      .run(cancelledAtIso, id);
  }

  countConfirmedForEvent(eventId: number): number {
    const row = this.db
      .prepare("SELECT COUNT(*) AS n FROM bookings WHERE event_id = ? AND status = 'confirmed'")
      .get(eventId) as { n: number };
    return row.n;
  }
}
