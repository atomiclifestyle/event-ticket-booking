import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, createTestContext, registerUser, type TestContext } from './helpers/testApp.js';

describe('GET /api/bookings/me', () => {
  let ctx: TestContext;
  let adminToken: string;
  let alice: { token: string; id: number };
  let bob: { token: string; id: number };

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (await registerUser(ctx, 'admin@example.com', { admin: true })).token;
    alice = await registerUser(ctx, 'alice@example.com');
    bob = await registerUser(ctx, 'bob@example.com');
  });
  afterEach(() => ctx.cleanup());

  const book = (eventId: number, tickets: number, token: string) =>
    request(ctx.app).post(`/api/events/${eventId}/book`).set(bearer(token)).send({ tickets });
  const myBookings = (token: string) => request(ctx.app).get('/api/bookings/me').set(bearer(token));

  it('requires authentication', async () => {
    const res = await request(ctx.app).get('/api/bookings/me');
    expect(res.status).toBe(401);
  });

  it('returns an empty list for a user with no bookings', async () => {
    const res = await myBookings(alice.token);

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("returns only the caller's bookings", async () => {
    const event = await createEvent(ctx, adminToken);
    await book(event.id, 2, alice.token);
    await book(event.id, 1, bob.token);

    const res = await myBookings(alice.token);

    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({ userId: alice.id, tickets: 2 });
  });

  it('includes the booking record fields and a summary of the event', async () => {
    const event = await createEvent(ctx, adminToken, { code: 'ROCK', name: 'Rock Night', venue: 'Arena', price: 25 });
    await book(event.id, 3, alice.token);

    const [booking] = (await myBookings(alice.token)).body;

    expect(booking).toMatchObject({
      id: expect.any(Number),
      eventId: event.id,
      tickets: 3,
      pricePerTicket: 25,
      totalPrice: 75,
      status: 'confirmed',
      bookedAt: expect.any(String),
      event: { id: event.id, code: 'ROCK', name: 'Rock Night', venue: 'Arena', startsAt: event.startsAt },
    });
  });

  it('lists the newest booking first', async () => {
    const first = await createEvent(ctx, adminToken, { code: 'A' });
    const second = await createEvent(ctx, adminToken, { code: 'B' });
    await book(first.id, 1, alice.token);
    ctx.clock.set(new Date('2030-01-01T11:00:00Z'));
    await book(second.id, 1, alice.token);

    const res = await myBookings(alice.token);

    expect(res.body.map((b: { eventId: number }) => b.eventId)).toEqual([second.id, first.id]);
  });

  it('keeps cancelled bookings in the history', async () => {
    const event = await createEvent(ctx, adminToken);
    const booking = (await book(event.id, 1, alice.token)).body;
    await request(ctx.app).post(`/api/bookings/${booking.id}/cancel`).set(bearer(alice.token));

    const res = await myBookings(alice.token);

    expect(res.body[0]).toMatchObject({ id: booking.id, status: 'cancelled' });
  });

  it('flags whether each booking can still be cancelled, based on the server clock', async () => {
    const event = await createEvent(ctx, adminToken, { startsAt: '2030-01-02T18:00:00Z' });
    await book(event.id, 1, alice.token);

    expect((await myBookings(alice.token)).body[0].cancellable).toBe(true);

    ctx.clock.set(new Date('2030-01-02T18:00:00Z'));
    expect((await myBookings(alice.token)).body[0].cancellable).toBe(false);
  });
});
