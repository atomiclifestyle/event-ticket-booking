import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, createTestContext, NOW, registerUser, type TestContext } from './helpers/testApp.js';

describe('POST /api/events/:id/book', () => {
  let ctx: TestContext;
  let adminToken: string;
  let user: { token: string; id: number };
  let event: Awaited<ReturnType<typeof createEvent>>;

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (await registerUser(ctx, 'admin@example.com', { admin: true })).token;
    user = await registerUser(ctx, 'user@example.com');
    event = await createEvent(ctx, adminToken, { price: 50, seatsAvailable: 10 });
  });
  afterEach(() => ctx.cleanup());

  const book = (eventId: number | string, body: unknown, token = user.token) =>
    request(ctx.app).post(`/api/events/${eventId}/book`).set(bearer(token)).send(body as object);

  const seatsLeft = (eventId = event.id) =>
    (ctx.db.prepare('SELECT seats_available AS n FROM events WHERE id = ?').get(eventId) as { n: number }).n;

  it('requires authentication', async () => {
    const res = await request(ctx.app).post(`/api/events/${event.id}/book`).send({ tickets: 1 });
    expect(res.status).toBe(401);
  });

  it('creates a confirmed booking with the full booking record', async () => {
    const res = await book(event.id, { tickets: 2 });

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      id: expect.any(Number),
      userId: user.id,
      eventId: event.id,
      tickets: 2,
      pricePerTicket: 50,
      totalPrice: 100,
      bookedAt: NOW.toISOString(),
      status: 'confirmed',
    });
  });

  it('decreases the seats available by the number of tickets', async () => {
    await book(event.id, { tickets: 3 });

    expect(seatsLeft()).toBe(7);
  });

  it('stores the booking in the database', async () => {
    const res = await book(event.id, { tickets: 1 });

    const row = ctx.db.prepare('SELECT user_id, event_id, tickets, status FROM bookings WHERE id = ?').get(res.body.id);
    expect(row).toEqual({ user_id: user.id, event_id: event.id, tickets: 1, status: 'confirmed' });
  });

  it('records the booking time from the clock', async () => {
    ctx.clock.set(new Date('2030-01-01T12:34:56.000Z'));

    const res = await book(event.id, { tickets: 1 });

    expect(res.body.bookedAt).toBe('2030-01-01T12:34:56.000Z');
  });

  it('computes the total without floating point drift', async () => {
    const pricey = await createEvent(ctx, adminToken, { code: 'ODD', price: 19.99, seatsAvailable: 10 });

    const res = await book(pricey.id, { tickets: 3 });

    expect(res.body.totalPrice).toBe(59.97);
  });

  it('keeps the booked price even if the event price changes later', async () => {
    const res = await book(event.id, { tickets: 2 });
    await request(ctx.app).put(`/api/events/${event.id}`).set(bearer(adminToken)).send({ price: 500 });

    const row = ctx.db.prepare('SELECT price_per_ticket, total_price FROM bookings WHERE id = ?').get(res.body.id);
    expect(row).toEqual({ price_per_ticket: 50, total_price: 100 });
  });

  it('allows booking every remaining seat, leaving zero', async () => {
    const res = await book(event.id, { tickets: 10 });

    expect(res.status).toBe(201);
    expect(seatsLeft()).toBe(0);
  });

  it('rejects more tickets than seats available with 409 and leaves seats unchanged', async () => {
    const res = await book(event.id, { tickets: 11 });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/only 10 seats? available/i);
    expect(seatsLeft()).toBe(10);
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM bookings').get()).toEqual({ n: 0 });
  });

  it('rejects a second booking that would oversell the event', async () => {
    await book(event.id, { tickets: 8 });

    const res = await book(event.id, { tickets: 3 });

    expect(res.status).toBe(409);
    expect(seatsLeft()).toBe(2);
  });

  it('rejects any booking for a sold-out event', async () => {
    const soldOut = await createEvent(ctx, adminToken, { code: 'FULL', seatsAvailable: 0 });

    const res = await book(soldOut.id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/sold out/i);
  });

  it.each([
    ['zero', { tickets: 0 }],
    ['negative', { tickets: -2 }],
    ['fractional', { tickets: 1.5 }],
    ['a numeric string', { tickets: '2' }],
    ['missing', {}],
    ['null', { tickets: null }],
  ])('rejects tickets that are %s with 400 and leaves seats unchanged', async (_label, body) => {
    const res = await book(event.id, body);

    expect(res.status).toBe(400);
    expect(res.body.error.message).toMatch(/tickets/i);
    expect(seatsLeft()).toBe(10);
  });

  it('rejects booking an event that has already started', async () => {
    ctx.clock.set(new Date('2030-01-02T18:00:00.001Z'));

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/already started/i);
    expect(seatsLeft()).toBe(10);
  });

  it('rejects booking an event starting at this very instant', async () => {
    ctx.clock.set(new Date(event.startsAt));

    const res = await book(event.id, { tickets: 1 });

    expect(res.status).toBe(409);
  });

  it('returns 404 for an unknown event', async () => {
    const res = await book(9999, { tickets: 1 });
    expect(res.status).toBe(404);
  });

  it('returns 400 for a non-numeric event id', async () => {
    const res = await book('abc', { tickets: 1 });
    expect(res.status).toBe(400);
  });
});
