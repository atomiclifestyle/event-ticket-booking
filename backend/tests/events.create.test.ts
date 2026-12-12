import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bearer, createTestContext, eventPayload, registerUser, type TestContext } from './helpers/testApp.js';

describe('POST /api/events', () => {
  let ctx: TestContext;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (await registerUser(ctx, 'admin@example.com', { admin: true })).token;
    userToken = (await registerUser(ctx, 'user@example.com')).token;
  });
  afterEach(() => ctx.cleanup());

  const create = (body: unknown, token = adminToken) =>
    request(ctx.app).post('/api/events').set(bearer(token)).send(body as object);

  it('requires authentication', async () => {
    const res = await request(ctx.app).post('/api/events').send(eventPayload());
    expect(res.status).toBe(401);
  });

  it('is forbidden for regular users', async () => {
    const res = await create(eventPayload(), userToken);
    expect(res.status).toBe(403);
  });

  it('lets an admin create an event and returns it with an id', async () => {
    const res = await create(eventPayload());

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      code: 'EVT-001',
      name: 'Rock Night',
      venue: 'Grand Arena',
      category: 'concert',
      startsAt: '2030-01-02T18:00:00.000Z',
      price: 50,
      seatsAvailable: 100,
    });
  });

  it('persists the event in the database', async () => {
    const res = await create(eventPayload());

    const row = ctx.db.prepare('SELECT code FROM events WHERE id = ?').get(res.body.id);
    expect(row).toEqual({ code: 'EVT-001' });
  });

  it('normalises the event code to upper case', async () => {
    const res = await create(eventPayload({ code: ' evt-abc ' }));

    expect(res.status).toBe(201);
    expect(res.body.code).toBe('EVT-ABC');
  });

  it('normalises date-times with an offset to UTC', async () => {
    const res = await create(eventPayload({ startsAt: '2030-01-02T23:30:00+05:30' }));

    expect(res.body.startsAt).toBe('2030-01-02T18:00:00.000Z');
  });

  it('rejects a duplicate event code with 409 and a clear message', async () => {
    await create(eventPayload());
    const res = await create(eventPayload({ code: 'evt-001', name: 'Another' }));

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/event code .*already exists/i);
  });

  it('allows free events (price 0)', async () => {
    const res = await create(eventPayload({ price: 0 }));
    expect(res.status).toBe(201);
  });

  it.each([
    ['missing code', { code: undefined }],
    ['blank name', { name: '  ' }],
    ['missing venue', { venue: undefined }],
    ['missing category', { category: undefined }],
    ['non-date startsAt', { startsAt: 'next friday' }],
    ['date without time zone', { startsAt: '2030-01-02T18:00:00' }],
    ['negative price', { price: -1 }],
    ['non-numeric price', { price: 'free' }],
    ['negative seats', { seatsAvailable: -5 }],
    ['fractional seats', { seatsAvailable: 10.5 }],
  ])('rejects %s with 400', async (_label, override) => {
    const res = await create(eventPayload(override));

    expect(res.status).toBe(400);
    expect(res.body.error.message).toEqual(expect.any(String));
  });
});
