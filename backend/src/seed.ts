/**
 * Populates a development database with an admin, a demo user and sample events.
 * Usage: npm run seed   (safe to re-run; existing rows are left alone)
 */
import bcrypt from 'bcryptjs';
import { loadConfig } from './config.js';
import { openDatabase } from './db/database.js';

const config = loadConfig();
const db = openDatabase(config.databaseFile);

const users = [
  { name: 'Admin', email: 'admin@example.com', password: 'Admin@123', role: 'admin' },
  { name: 'Demo User', email: 'user@example.com', password: 'User@1234', role: 'user' },
];
const insertUser = db.prepare(
  'INSERT OR IGNORE INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
);
for (const u of users) {
  insertUser.run(u.name, u.email, bcrypt.hashSync(u.password, 10), u.role);
}

/** Dates are relative to today so the demo always has upcoming events. */
const inDays = (days: number, hour: number) => {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() + days);
  date.setUTCHours(hour, 0, 0, 0);
  return date.toISOString();
};

const events = [
  ['CON-001', 'Neon Skies Live', 'Aurora Arena, Mumbai', 'concert', inDays(5, 14), 1499, 250],
  ['CON-002', 'Midnight Jazz Sessions', 'The Blue Room, Pune', 'concert', inDays(12, 16), 799, 80],
  ['CNF-001', 'TypeScript Summit 2027', 'Convention Hall, Bengaluru', 'conference', inDays(20, 4), 4999, 400],
  ['CNF-002', 'AI Builders Conference', 'Tech Park Auditorium, Hyderabad', 'conference', inDays(34, 4), 3499, 300],
  ['SPT-001', 'City Derby: FC North vs FC South', 'Riverside Stadium, Delhi', 'sports', inDays(9, 13), 599, 1200],
  ['SPT-002', 'Pro Kabaddi Finals', 'Indoor Arena, Chennai', 'sports', inDays(27, 14), 899, 5],
  ['THR-001', 'Hamlet - A Modern Retelling', 'Royal Theatre, Kolkata', 'theatre', inDays(7, 13), 650, 120],
  ['THR-002', 'The Improv Night', 'Studio 9, Mumbai', 'theatre', inDays(15, 15), 450, 0],
] as const;
const insertEvent = db.prepare(
  `INSERT OR IGNORE INTO events (code, name, venue, category, starts_at, price, seats_available)
   VALUES (?, ?, ?, ?, ?, ?, ?)`,
);
for (const event of events) {
  insertEvent.run(...event);
}

console.log('Seeded. Admin: admin@example.com / Admin@123   User: user@example.com / User@1234');
db.close();
