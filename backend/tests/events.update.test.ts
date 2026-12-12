import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, createTestContext, registerUser, type TestContext } from './helpers/testApp.js';

describe('PUT /api/events/:id', () => {
  let ctx: TestContext;
  let adminToken: string;
  let userToken: string;
  let eventId: number;

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (await registerUser(ctx, 'admin@example.com', { admin: true })).token;
    userToken = (await registerUser(ctx, 'user@example.com')).token;
    eventId = (await createEvent(ctx, adminToken)).id;
  });
  afterEach(() => ctx.cleanup());

  const update = (id: number | string, body: object, token = adminToken) =>
    request(ctx.app).put(`/api/events/${id}`).set(bearer(token)).send(body);

  it('requires authentication', async () => {
    const res = await request(ctx.app).put(`/api/events/${eventId}`).send({ name: 'X' });
    expect(res.status).toBe(401);
  });

  it('is forbidden for regular users', async () => {
    const res = await update(eventId, { name: 'Hacked' }, userToken);
    expect(res.status).toBe(403);
  });

  it('updates the supplied fields and returns the updated event', async () => {
    const res = await update(eventId, { name: 'Rock Night Reloaded', price: 65, venue: 'Dome' });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: eventId, name: 'Rock Night Reloaded', price: 65, venue: 'Dome' });
  });

  it('leaves fields that were not supplied untouched', async () => {
    const res = await update(eventId, { name: 'Renamed' });

    expect(res.body).toMatchObject({
      code: 'EVT-001',
      venue: 'Grand Arena',
      category: 'concert',
      price: 50,
      seatsAvailable: 100,
    });
  });

  it('persists the change', async () => {
    await update(eventId, { startsAt: '2030-05-05T12:00:00Z' });

    const row = ctx.db.prepare('SELECT starts_at FROM events WHERE id = ?').get(eventId);
    expect(row).toEqual({ starts_at: '2030-05-05T12:00:00.000Z' });
  });

  it('allows an admin to set the seats available', async () => {
    const res = await update(eventId, { seatsAvailable: 10 });

    expect(res.body.seatsAvailable).toBe(10);
  });

  it('lets an event keep its own code', async () => {
    const res = await update(eventId, { code: 'evt-001', name: 'Same code' });

    expect(res.status).toBe(200);
    expect(res.body.code).toBe('EVT-001');
  });

  it("rejects another event's code with 409 and leaves the event unchanged", async () => {
    await createEvent(ctx, adminToken, { code: 'EVT-002', name: 'Other' });

    const res = await update(eventId, { code: 'evt-002', name: 'Should not apply' });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/event code .*already exists/i);
    const row = ctx.db.prepare('SELECT name, code FROM events WHERE id = ?').get(eventId);
    expect(row).toEqual({ name: 'Rock Night', code: 'EVT-001' });
  });

  it('returns 404 for an unknown event', async () => {
    const res = await update(9999, { name: 'Ghost' });
    expect(res.status).toBe(404);
  });

  it('returns 400 for a non-numeric id', async () => {
    const res = await update('abc', { name: 'Ghost' });
    expect(res.status).toBe(400);
  });

  it.each([
    ['empty body', {}],
    ['blank name', { name: '' }],
    ['negative price', { price: -3 }],
    ['invalid date', { startsAt: 'soon' }],
    ['fractional seats', { seatsAvailable: 1.5 }],
  ])('rejects %s with 400', async (_label, body) => {
    const res = await update(eventId, body);
    expect(res.status).toBe(400);
  });
});
