import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestContext, type TestContext } from './helpers/testApp.js';

describe('POST /api/auth/register', () => {
  let ctx: TestContext;
  beforeEach(() => {
    ctx = createTestContext();
  });
  afterEach(() => ctx.cleanup());

  const validBody = { name: 'Asha Rao', email: 'asha@example.com', password: 'Passw0rd!' };

  it('creates a user and returns a token plus the public profile', async () => {
    const res = await request(ctx.app).post('/api/auth/register').send(validBody);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Asha Rao', email: 'asha@example.com', role: 'user' });
  });

  it('never exposes the password or its hash', async () => {
    const res = await request(ctx.app).post('/api/auth/register').send(validBody);

    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
  });

  it('stores a hash, not the plain-text password', async () => {
    await request(ctx.app).post('/api/auth/register').send(validBody);

    const row = ctx.db.prepare('SELECT password_hash FROM users').get() as { password_hash: string };
    expect(row.password_hash).not.toContain('Passw0rd!');
  });

  it('always registers regular users, even if a role is supplied', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...validBody, role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('user');
  });

  it('rejects a duplicate email (case-insensitive) with 409', async () => {
    await request(ctx.app).post('/api/auth/register').send(validBody);
    const res = await request(ctx.app)
      .post('/api/auth/register')
      .send({ ...validBody, email: 'ASHA@example.com' });

    expect(res.status).toBe(409);
    expect(res.body.error.message).toMatch(/already registered/i);
  });

  it.each([
    ['missing name', { ...validBody, name: '' }],
    ['invalid email', { ...validBody, email: 'not-an-email' }],
    ['short password', { ...validBody, password: 'short' }],
    ['missing body', {}],
  ])('rejects %s with 400 and a clear error', async (_label, body) => {
    const res = await request(ctx.app).post('/api/auth/register').send(body);

    expect(res.status).toBe(400);
    expect(res.body.error.message).toEqual(expect.any(String));
  });
});
