import type { Database } from 'better-sqlite3';
import cors from 'cors';
import express from 'express';
import type { Clock } from './clock.js';
import { systemClock } from './clock.js';
import { authRoutes } from './http/authRoutes.js';
import { errorHandler } from './http/errorHandler.js';
import { sqliteTransaction } from './db/transaction.js';
import { BookingRepository } from './repositories/bookingRepository.js';
import { EventRepository } from './repositories/eventRepository.js';
import { UserRepository } from './repositories/userRepository.js';
import { bookingRoutes } from './http/bookingRoutes.js';
import { eventRoutes } from './http/eventRoutes.js';
import { AuthService } from './services/authService.js';
import { BookingService } from './services/bookingService.js';
import { EventService } from './services/eventService.js';
import { TokenService } from './services/tokenService.js';

export interface AppDependencies {
  db: Database;
  jwtSecret: string;
  clock?: Clock;
  /** Lower in tests to keep the suite fast. */
  bcryptRounds?: number;
}

/**
 * Composition root: wires repositories -> services -> routes.
 * Every collaborator is injected, so tests can swap the clock or database.
 */
export function createApp({ db, jwtSecret, clock = systemClock, bcryptRounds }: AppDependencies) {
  const users = new UserRepository(db);
  const tokens = new TokenService(jwtSecret);
  const auth = new AuthService(users, tokens, bcryptRounds);
  const eventRepository = new EventRepository(db);
  const events = new EventService(eventRepository, clock);
  const bookings = new BookingService(eventRepository, new BookingRepository(db), clock, sqliteTransaction(db));

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/auth', authRoutes(auth));
  app.use('/api/events', eventRoutes(events, tokens));
  app.use('/api', bookingRoutes(bookings, tokens));
  app.use(errorHandler);
  return app;
}
