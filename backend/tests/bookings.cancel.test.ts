import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, createTestContext, registerUser, type TestContext } from './helpers/testApp.js';

describe('POST /api/bookings/:id/cancel', () => {
  let ctx: TestContext;
  let adminToken: string;
  let alice: { token: string; id: number };
  let bob: { token: string; id: number };
  let event: Awaited<ReturnType<typeof createEvent>>;
  let bookingId: number;

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (await registerUser(ctx, 'admin@example.com', { admin: true })).token;
    alice = await registerUser(ctx, 'alice@example.com');
    bob = await registerUser(ctx, 'bob@example.com');
    event = await createEvent(ctx, adminToken, { seatsAvailable: 10 });
    const booking = await request(ctx.app)
      .post(`/api/events/${event.id}/book`)
      .set(bearer(alice.token))
      .send({ tickets: 4 });
    bookingId = booking.body.id;
  });
  afterEach(() => ctx.cleanup());

  const cancel = (id: number | string, token = alice.token) =>
    request(ctx.app).post(`/api/bookings/${id}/cancel`).set(bearer(token));
  const seatsLeft = () =>
    (ctx.db.prepare('SELECT seats_available AS n FROM events WHERE id = ?').get(event.id) as { n: number }).n;

  it('requires authentication', async () => {
    const res = await request(ctx.app).post(`/api/bookings/${bookingId}/cancel`);
    expect(res.status).toBe(401);
  });

  it('marks the booking as cancelled and returns it', async () => {
    const res = await cancel(bookingId);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: bookingId, status: 'cancelled', cancelledAt: expect.any(String) });
  });

  it('returns the tickets to the seats available', async () => {
    expect(seatsLeft()).toBe(6);

    await cancel(bookingId);

    expect(seatsLeft()).toBe(10);
  });

  it('records the cancellation time from the clock', async () => {
    ctx.clock.set(new Date('2030-01-01T15:00:00.000Z'));

    const res = await cancel(bookingId);

    expect(res.body.cancelledAt).toBe('2030-01-01T15:00:00.000Z');
  });

  it('cannot be done twice, and the seats are not returned a second time', async () => {
    await cancel(bookingId);

    const again = await cancel(bookingId);

    expect(again.status).toBe(409);
    expect(again.body.error.message).toMatch(/already cancelled/i);
    expect(seatsLeft()).toBe(10);
  });

  it("is forbidden for someone else's booking, which stays confirmed", async () => {
    const res = await cancel(bookingId, bob.token);

    expect(res.status).toBe(403);
    expect(seatsLeft()).toBe(6);
    expect(ctx.db.prepare('SELECT status FROM bookings WHERE id = ?').get(bookingId)).toEqual({ status: 'confirmed' });
  });

  it('is forbidden even for admins - only the booking owner may cancel', async () => {
    const res = await cancel(bookingId, adminToken);
    expect(res.status).toBe(403);
  });

  it('is rejected once the event has started', async () => {
    ctx.clock.set(new Date('2030-01-02T18:00:00.000Z'));

    const res = await cancel(bookingId);

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/already started/i);
    expect(seatsLeft()).toBe(6);
  });

  it('is still allowed one millisecond before the event starts', async () => {
    ctx.clock.set(new Date('2030-01-02T17:59:59.999Z'));

    const res = await cancel(bookingId);

    expect(res.status).toBe(200);
  });

  it('returns 404 for an unknown booking', async () => {
    const res = await cancel(9999);
    expect(res.status).toBe(404);
  });

  it('returns 400 for a non-numeric id', async () => {
    const res = await cancel('abc');
    expect(res.status).toBe(400);
  });

  it('lets the freed seats be booked by someone else', async () => {
    await request(ctx.app).post(`/api/events/${event.id}/book`).set(bearer(bob.token)).send({ tickets: 6 });
    expect(seatsLeft()).toBe(0);

    await cancel(bookingId);
    const res = await request(ctx.app).post(`/api/events/${event.id}/book`).set(bearer(bob.token)).send({ tickets: 4 });

    expect(res.status).toBe(201);
  });
});
