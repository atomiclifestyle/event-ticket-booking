import type { Database } from 'better-sqlite3';
import cors from 'cors';
import express from 'express';
import type { Clock } from './clock.js';
import { systemClock } from './clock.js';
import { authRoutes } from './http/authRoutes.js';
import { errorHandler } from './http/errorHandler.js';
import { UserRepository } from './repositories/userRepository.js';
import { AuthService } from './services/authService.js';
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
  void clock; // used by event/booking services in later commits

  const app = express();
  app.use(cors());
  app.use(express.json());
  app.use('/api/auth', authRoutes(auth));
  app.use(errorHandler);
  return app;
}
