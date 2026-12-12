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
  `);
  return db;
}
