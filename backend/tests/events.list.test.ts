import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, createTestContext, registerUser, type TestContext } from './helpers/testApp.js';

describe('GET /api/events', () => {
  let ctx: TestContext;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (await registerUser(ctx, 'admin@example.com', { admin: true })).token;
    userToken = (await registerUser(ctx, 'user@example.com')).token;
  });
  afterEach(() => ctx.cleanup());

  const list = (token = userToken) => request(ctx.app).get('/api/events').set(bearer(token));

  it('requires authentication', async () => {
    const res = await request(ctx.app).get('/api/events');
    expect(res.status).toBe(401);
  });

  it('returns an empty list when there are no events', async () => {
    const res = await list();

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('returns upcoming events ordered by start time, soonest first', async () => {
    await createEvent(ctx, adminToken, { code: 'LATE', startsAt: '2030-03-01T10:00:00Z' });
    await createEvent(ctx, adminToken, { code: 'SOON', startsAt: '2030-01-05T10:00:00Z' });
    await createEvent(ctx, adminToken, { code: 'MID', startsAt: '2030-02-01T10:00:00Z' });

    const res = await list();

    expect(res.body.map((e: { code: string }) => e.code)).toEqual(['SOON', 'MID', 'LATE']);
  });

  it('hides events that have already started, including one starting right now', async () => {
    await createEvent(ctx, adminToken, { code: 'PAST', startsAt: '2029-12-31T10:00:00Z' });
    await createEvent(ctx, adminToken, { code: 'NOW', startsAt: '2030-01-01T10:00:00Z' });
    await createEvent(ctx, adminToken, { code: 'FUTURE', startsAt: '2030-01-01T10:00:01Z' });

    const res = await list();

    expect(res.body.map((e: { code: string }) => e.code)).toEqual(['FUTURE']);
  });

  it('keeps sold-out upcoming events visible so the UI can show them as sold out', async () => {
    await createEvent(ctx, adminToken, { code: 'FULL', seatsAvailable: 0 });

    const res = await list();

    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ code: 'FULL', seatsAvailable: 0 });
  });

  it('picks up events as time passes (uses the injected clock)', async () => {
    await createEvent(ctx, adminToken, { code: 'SOON', startsAt: '2030-01-05T10:00:00Z' });
    ctx.clock.set(new Date('2030-01-06T00:00:00Z'));

    const res = await list();

    expect(res.body).toEqual([]);
  });
});
