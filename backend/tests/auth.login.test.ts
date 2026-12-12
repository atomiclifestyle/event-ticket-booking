import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestContext, defaultPassword, registerUser, type TestContext } from './helpers/testApp.js';

describe('POST /api/auth/login', () => {
  let ctx: TestContext;
  beforeEach(async () => {
    ctx = createTestContext();
    await registerUser(ctx, 'asha@example.com', { name: 'Asha Rao' });
  });
  afterEach(() => ctx.cleanup());

  it('returns a token and the public profile for valid credentials', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'asha@example.com', password: defaultPassword });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ email: 'asha@example.com', name: 'Asha Rao', role: 'user' });
    expect(JSON.stringify(res.body)).not.toMatch(/password/i);
  });

  it('matches the email case-insensitively', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'ASHA@Example.com', password: defaultPassword });

    expect(res.status).toBe(200);
  });

  it('rejects a wrong password with 401', async () => {
    const res = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'asha@example.com', password: 'wrong-password' });

    expect(res.status).toBe(401);
  });

  it('gives the same 401 message for unknown emails, so accounts cannot be enumerated', async () => {
    const wrongPassword = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'asha@example.com', password: 'wrong-password' });
    const unknownEmail = await request(ctx.app)
      .post('/api/auth/login')
      .send({ email: 'nobody@example.com', password: defaultPassword });

    expect(unknownEmail.status).toBe(401);
    expect(unknownEmail.body.error.message).toBe(wrongPassword.body.error.message);
  });

  it.each([
    ['missing email', { password: defaultPassword }],
    ['missing password', { email: 'asha@example.com' }],
    ['empty body', {}],
  ])('rejects %s with 400', async (_label, body) => {
    const res = await request(ctx.app).post('/api/auth/login').send(body);

    expect(res.status).toBe(400);
  });
});
