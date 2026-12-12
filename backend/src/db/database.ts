import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';

export function openDatabase(file: string): Database.Database {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const db = new Database(file);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      name          TEXT NOT NULL,
      email         TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin'))
    );

    CREATE TABLE IF NOT EXISTS events (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      code             TEXT NOT NULL UNIQUE,
      name             TEXT NOT NULL,
      venue            TEXT NOT NULL,
      category         TEXT NOT NULL,
      starts_at        TEXT NOT NULL,  -- ISO-8601 UTC, sorts lexicographically
      price            REAL NOT NULL CHECK (price >= 0),
      seats_available  INTEGER NOT NULL CHECK (seats_available >= 0)
    );

    CREATE TABLE IF NOT EXISTS bookings (
      id               INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id          INTEGER NOT NULL REFERENCES users(id),
      event_id         INTEGER NOT NULL REFERENCES events(id) ON DELETE CASCADE,
      tickets          INTEGER NOT NULL CHECK (tickets >= 1),
      price_per_ticket REAL    NOT NULL,   -- snapshot of the event price at booking time
      total_price      REAL    NOT NULL,
      booked_at        TEXT    NOT NULL,   -- ISO-8601 UTC
      status           TEXT    NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'cancelled')),
      cancelled_at     TEXT
    );
    CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id);
    CREATE INDEX IF NOT EXISTS idx_bookings_event ON bookings(event_id);
  `);
  return db;
}
