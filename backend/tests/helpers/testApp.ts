import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import request from 'supertest';
import type { Database } from 'better-sqlite3';
import { createApp } from '../../src/app.js';
import { openDatabase } from '../../src/db/database.js';
import type { Clock } from '../../src/clock.js';

/** A clock tests can move around to exercise "past event" rules deterministically. */
export class FakeClock implements Clock {
  constructor(private current: Date) {}
  now(): Date {
    return new Date(this.current);
  }
  set(next: Date): void {
    this.current = next;
  }
}

export const NOW = new Date('2030-01-01T10:00:00.000Z');

export interface TestContext {
  app: ReturnType<typeof createApp>;
  db: Database;
  clock: FakeClock;
  cleanup: () => void;
}

/**
 * Boots the real app against a throw-away SQLite *file* (never :memory:),
 * so tests exercise the same persistence path as production.
 */
export function createTestContext(): TestContext {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ticketing-test-'));
  const db = openDatabase(path.join(dir, 'test.db'));
  const clock = new FakeClock(NOW);
  const app = createApp({ db, clock, jwtSecret: 'test-secret', bcryptRounds: 4 });
  return {
    app,
    db,
    clock,
    cleanup: () => {
      db.close();
      fs.rmSync(dir, { recursive: true, force: true });
    },
  };
}

export const defaultPassword = 'Passw0rd!';

/** Registers a user through the API and returns their token and id. */
export async function registerUser(
  ctx: TestContext,
  email: string,
  options: { admin?: boolean; name?: string } = {},
): Promise<{ token: string; id: number; email: string }> {
  const res = await request(ctx.app)
    .post('/api/auth/register')
    .send({ name: options.name ?? 'Test User', email, password: defaultPassword });
  if (options.admin) {
    ctx.db.prepare("UPDATE users SET role = 'admin' WHERE email = ?").run(email.toLowerCase());
    const login = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email, password: defaultPassword });
    return { token: login.body.token, id: res.body.user.id, email };
  }
  return { token: res.body.token, id: res.body.user.id, email };
}

export const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });

/** Valid event payload starting one day after NOW; override fields per test. */
export function eventPayload(overrides: Record<string, unknown> = {}) {
  return {
    code: 'EVT-001',
    name: 'Rock Night',
    venue: 'Grand Arena',
    category: 'concert',
    startsAt: '2030-01-02T18:00:00.000Z',
    price: 50,
    seatsAvailable: 100,
    ...overrides,
  };
}

/** Creates an event through the admin API and returns the created event. */
export async function createEvent(
  ctx: TestContext,
  adminToken: string,
  overrides: Record<string, unknown> = {},
) {
  const res = await request(ctx.app)
    .post('/api/events')
    .set(bearer(adminToken))
    .send(eventPayload(overrides));
  if (res.status !== 201) {
    throw new Error(`createEvent failed: ${res.status} ${JSON.stringify(res.body)}`);
  }
  return res.body as {
    id: number;
    code: string;
    name: string;
    venue: string;
    category: string;
    startsAt: string;
    price: number;
    seatsAvailable: number;
  };
}
