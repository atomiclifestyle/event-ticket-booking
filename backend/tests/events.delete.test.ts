import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, createTestContext, registerUser, type TestContext } from './helpers/testApp.js';

describe('DELETE /api/events/:id', () => {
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

  const remove = (id: number | string, token = adminToken) =>
    request(ctx.app).delete(`/api/events/${id}`).set(bearer(token));

  it('requires authentication', async () => {
    const res = await request(ctx.app).delete(`/api/events/${eventId}`);
    expect(res.status).toBe(401);
  });

  it('is forbidden for regular users and keeps the event', async () => {
    const res = await remove(eventId, userToken);

    expect(res.status).toBe(403);
    const list = await request(ctx.app).get('/api/events').set(bearer(userToken));
    expect(list.body).toHaveLength(1);
  });

  it('deletes the event with 204 and removes it from the database', async () => {
    const res = await remove(eventId);

    expect(res.status).toBe(204);
    expect(ctx.db.prepare('SELECT COUNT(*) AS n FROM events').get()).toEqual({ n: 0 });
  });

  it('frees the event code for reuse', async () => {
    await remove(eventId);

    const again = await request(ctx.app)
      .post('/api/events')
      .set(bearer(adminToken))
      .send({ code: 'EVT-001', name: 'Reborn', venue: 'V', category: 'sports', startsAt: '2030-06-01T10:00:00Z', price: 1, seatsAvailable: 1 });
    expect(again.status).toBe(201);
  });

  it('returns 404 for an unknown event and for a repeated delete', async () => {
    expect((await remove(9999)).status).toBe(404);

    await remove(eventId);
    expect((await remove(eventId)).status).toBe(404);
  });

  it('returns 400 for a non-numeric id', async () => {
    const res = await remove('abc');
    expect(res.status).toBe(400);
  });
});
