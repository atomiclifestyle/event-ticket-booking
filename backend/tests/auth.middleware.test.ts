import express from 'express';
import jwt from 'jsonwebtoken';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { authenticate, requireAdmin } from '../src/http/authMiddleware.js';
import { errorHandler } from '../src/http/errorHandler.js';
import { TokenService } from '../src/services/tokenService.js';

const tokens = new TokenService('unit-secret');

/** Tiny app exposing one authenticated and one admin-only route. */
function buildApp() {
  const app = express();
  app.get('/private', authenticate(tokens), (req, res) => {
    res.json(req.auth);
  });
  app.get('/admin', authenticate(tokens), requireAdmin, (_req, res) => {
    res.json({ ok: true });
  });
  app.use(errorHandler);
  return app;
}

describe('authenticate', () => {
  it('rejects requests without an Authorization header with 401', async () => {
    const res = await request(buildApp()).get('/private');
    expect(res.status).toBe(401);
  });

  it('rejects a header that is not a Bearer token', async () => {
    const res = await request(buildApp()).get('/private').set('Authorization', 'Basic abc');
    expect(res.status).toBe(401);
  });

  it('rejects a garbage token', async () => {
    const res = await request(buildApp()).get('/private').set('Authorization', 'Bearer not.a.jwt');
    expect(res.status).toBe(401);
  });

  it('rejects a token signed with a different secret', async () => {
    const forged = jwt.sign({ sub: '1', role: 'admin' }, 'other-secret');
    const res = await request(buildApp()).get('/private').set('Authorization', `Bearer ${forged}`);
    expect(res.status).toBe(401);
  });

  it('rejects an expired token', async () => {
    const expired = jwt.sign({ sub: '1', role: 'user' }, 'unit-secret', { expiresIn: -10 });
    const res = await request(buildApp()).get('/private').set('Authorization', `Bearer ${expired}`);
    expect(res.status).toBe(401);
  });

  it('exposes the caller identity on req.auth for a valid token', async () => {
    const token = tokens.issue({ id: 7, role: 'user' });
    const res = await request(buildApp()).get('/private').set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ userId: 7, role: 'user' });
  });
});

describe('requireAdmin', () => {
  it('allows admins', async () => {
    const token = tokens.issue({ id: 1, role: 'admin' });
    const res = await request(buildApp()).get('/admin').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
  });

  it('forbids regular users with 403', async () => {
    const token = tokens.issue({ id: 2, role: 'user' });
    const res = await request(buildApp()).get('/admin').set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(403);
  });
});
