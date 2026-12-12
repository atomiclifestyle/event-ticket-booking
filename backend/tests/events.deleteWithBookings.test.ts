import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, createTestContext, registerUser, type TestContext } from './helpers/testApp.js';

describe('DELETE /api/events/:id when bookings exist', () => {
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

  const remove = () => request(ctx.app).delete(`/api/events/${eventId}`).set(bearer(adminToken));
  const book = () =>
    request(ctx.app).post(`/api/events/${eventId}/book`).set(bearer(userToken)).send({ tickets: 2 });

  it('refuses with 409 while confirmed bookings exist, so customers are not left without tickets', async () => {
    await book();

    const res = await remove();

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/confirmed bookings/i);
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM events').get()).toEqual({ n: 1 });
  });

  it('allows deletion once every booking has been cancelled, removing their history with the event', async () => {
    const booking = (await book()).body;
    await request(ctx.app).post(`/api/bookings/${booking.id}/cancel`).set(bearer(userToken));

    const res = await remove();

    expect(res.status).toBe(204);
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM bookings').get()).toEqual({ n: 0 });
  });
});
