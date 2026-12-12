import bcrypt from 'bcryptjs';
import type { Database } from 'better-sqlite3';
import express from 'express';
import jwt from 'jsonwebtoken';
import type { Clock } from './clock.js';
import { systemClock } from './clock.js';

export interface AppDependencies {
  db: Database;
  jwtSecret: string;
  clock?: Clock;
}

export function createApp({ db, jwtSecret }: AppDependencies) {
  const app = express();
  app.use(express.json());

  app.post('/api/auth/register', (req, res) => {
    const { name, email, password } = req.body ?? {};
    if (!name || typeof email !== 'string' || !email.includes('@') || typeof password !== 'string' || password.length < 8) {
      res.status(400).json({ error: { message: 'Invalid registration details' } });
      return;
    }
    const normalisedEmail = email.toLowerCase();
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(normalisedEmail);
    if (existing) {
      res.status(409).json({ error: { message: 'Email is already registered' } });
      return;
    }
    const hash = bcrypt.hashSync(password, 4);
    const result = db
      .prepare("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'user')")
      .run(name, normalisedEmail, hash);
    const user = { id: Number(result.lastInsertRowid), name, email: normalisedEmail, role: 'user' };
    const token = jwt.sign({ sub: user.id, role: user.role }, jwtSecret, { expiresIn: '1h' });
    res.status(201).json({ token, user });
  });

  return app;
}
