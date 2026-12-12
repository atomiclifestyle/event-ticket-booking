import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, createTestContext, registerUser, type TestContext } from './helpers/testApp.js';

describe('POST /api/events/:id/add-seats', () => {
  let ctx: TestContext;
  let adminToken: string;
  let userToken: string;
  let eventId: number;

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (await registerUser(ctx, 'admin@example.com', { admin: true })).token;
    userToken = (await registerUser(ctx, 'user@example.com')).token;
    eventId = (await createEvent(ctx, adminToken, { seatsAvailable: 10 })).id;
  });
  afterEach(() => ctx.cleanup());

  const addSeats = (id: number | string, body: unknown, token = adminToken) =>
    request(ctx.app).post(`/api/events/${id}/add-seats`).set(bearer(token)).send(body as object);

  const seatsLeft = () =>
    (ctx.db.prepare('SELECT seats_available AS n FROM events WHERE id = ?').get(eventId) as { n: number }).n;

  it('requires authentication', async () => {
    const res = await request(ctx.app).post(`/api/events/${eventId}/add-seats`).send({ seats: 5 });
    expect(res.status).toBe(401);
  });

  it('is forbidden for regular users and changes nothing', async () => {
    const res = await addSeats(eventId, { seats: 5 }, userToken);

    expect(res.status).toBe(403);
    expect(seatsLeft()).toBe(10);
  });

  it('adds seats to the available count and returns the updated event', async () => {
    const res = await addSeats(eventId, { seats: 50 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: eventId, seatsAvailable: 60 });
    expect(seatsLeft()).toBe(60);
  });

  it('reopens a sold-out event for booking', async () => {
    await request(ctx.app).post(`/api/events/${eventId}/book`).set(bearer(userToken)).send({ tickets: 10 });
    expect(seatsLeft()).toBe(0);

    await addSeats(eventId, { seats: 2 });
    const res = await request(ctx.app).post(`/api/events/${eventId}/book`).set(bearer(userToken)).send({ tickets: 2 });

    expect(res.status).toBe(201);
  });

  it('accumulates across calls', async () => {
    await addSeats(eventId, { seats: 5 });
    await addSeats(eventId, { seats: 5 });

    expect(seatsLeft()).toBe(20);
  });

  it.each([
    ['zero', { seats: 0 }],
    ['negative', { seats: -5 }],
    ['fractional', { seats: 2.5 }],
    ['a string', { seats: '5' }],
    ['missing', {}],
  ])('rejects seats that are %s with 400 and changes nothing', async (_label, body) => {
    const res = await addSeats(eventId, body);

    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/seats/i);
    expect(seatsLeft()).toBe(10);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await addSeats(9999, { seats: 5 });
    expect(res.status).toBe(404);
  });

  it('returns 400 for a non-numeric id', async () => {
    const res = await addSeats('abc', { seats: 5 });
    expect(res.status).toBe(400);
  });
});
