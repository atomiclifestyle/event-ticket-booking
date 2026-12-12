import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { bearer, createEvent, createTestContext, registerUser, type TestContext } from './helpers/testApp.js';

describe('GET /api/events/search', () => {
  let ctx: TestContext;
  let adminToken: string;
  let userToken: string;

  beforeEach(async () => {
    ctx = createTestContext();
    adminToken = (await registerUser(ctx, 'admin@example.com', { admin: true })).token;
    userToken = (await registerUser(ctx, 'user@example.com')).token;

    await createEvent(ctx, adminToken, {
      code: 'ROCK', name: 'Rock Night', venue: 'Grand Arena', category: 'concert',
      startsAt: '2030-01-10T18:00:00Z', price: 50,
    });
    await createEvent(ctx, adminToken, {
      code: 'JAZZ', name: 'Jazz Evening', venue: 'Blue Room', category: 'concert',
      startsAt: '2030-02-10T18:00:00Z', price: 20,
    });
    await createEvent(ctx, adminToken, {
      code: 'TECH', name: 'TypeScript Summit', venue: 'Grand Convention Hall', category: 'conference',
      startsAt: '2030-03-10T09:00:00Z', price: 150,
    });
    await createEvent(ctx, adminToken, {
      code: 'OLD', name: 'Rock Retro', venue: 'Grand Arena', category: 'concert',
      startsAt: '2029-06-01T18:00:00Z', price: 10,
    });
  });
  afterEach(() => ctx.cleanup());

  const search = (query: Record<string, string>) =>
    request(ctx.app).get('/api/events/search').query(query).set(bearer(userToken));
  const codes = (res: request.Response) => res.body.map((e: { code: string }) => e.code);

  it('requires authentication', async () => {
    const res = await request(ctx.app).get('/api/events/search');
    expect(res.status).toBe(401);
  });

  it('returns every upcoming event when no filter is given', async () => {
    const res = await search({});

    expect(res.status).toBe(200);
    expect(codes(res)).toEqual(['ROCK', 'JAZZ', 'TECH']);
  });

  it('never returns events that already started', async () => {
    const res = await search({ name: 'rock' });

    expect(codes(res)).toEqual(['ROCK']);
  });

  it('matches name by case-insensitive substring', async () => {
    const res = await search({ name: 'SCRIPT' });
    expect(codes(res)).toEqual(['TECH']);
  });

  it('matches venue by case-insensitive substring', async () => {
    const res = await search({ venue: 'grand' });
    expect(codes(res)).toEqual(['ROCK', 'TECH']);
  });

  it('matches category case-insensitively and exactly', async () => {
    expect(codes(await search({ category: 'CONCERT' }))).toEqual(['ROCK', 'JAZZ']);
    expect(codes(await search({ category: 'conc' }))).toEqual([]);
  });

  it('filters by price range, inclusive on both ends', async () => {
    expect(codes(await search({ minPrice: '20', maxPrice: '50' }))).toEqual(['ROCK', 'JAZZ']);
    expect(codes(await search({ minPrice: '100' }))).toEqual(['TECH']);
    expect(codes(await search({ maxPrice: '20' }))).toEqual(['JAZZ']);
  });

  it('filters by date range using full ISO date-times', async () => {
    const res = await search({ from: '2030-02-01T00:00:00Z', to: '2030-02-28T23:59:59Z' });
    expect(codes(res)).toEqual(['JAZZ']);
  });

  it('treats a date-only "to" as the whole day', async () => {
    const res = await search({ from: '2030-03-10', to: '2030-03-10' });
    expect(codes(res)).toEqual(['TECH']);
  });

  it('combines filters with AND', async () => {
    const res = await search({ category: 'concert', maxPrice: '30', venue: 'blue' });
    expect(codes(res)).toEqual(['JAZZ']);
  });

  it('returns an empty list when nothing matches', async () => {
    const res = await search({ name: 'does-not-exist' });

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('is not confused by SQL wildcard characters in the text', async () => {
    expect(codes(await search({ name: '%' }))).toEqual([]);
    expect(codes(await search({ name: "'; DROP TABLE events;--" }))).toEqual([]);
    expect(codes(await search({}))).toHaveLength(3);
  });

  it.each([
    ['non-numeric minPrice', { minPrice: 'cheap' }],
    ['negative maxPrice', { maxPrice: '-5' }],
    ['minPrice above maxPrice', { minPrice: '100', maxPrice: '10' }],
    ['invalid from date', { from: 'yesterday' }],
    ['from after to', { from: '2030-05-01', to: '2030-04-01' }],
  ])('rejects %s with 400', async (_label, query) => {
    const res = await search(query);
    expect(res.status).toBe(400);
  });
});
