import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { loadConfig } from '../src/config.js';
import { errorHandler } from '../src/http/errorHandler.js';

describe('loadConfig', () => {
  it('falls back to development defaults', () => {
    const config = loadConfig({});

    expect(config.port).toBe(4000);
    expect(config.databaseFile).toMatch(/data[\\/]events\.db$/);
    expect(config.jwtSecret).toEqual(expect.any(String));
  });

  it('reads overrides from the environment', () => {
    const config = loadConfig({ PORT: '5000', DATABASE_FILE: '/tmp/x.db', JWT_SECRET: 's3cret' });

    expect(config).toEqual({ port: 5000, databaseFile: '/tmp/x.db', jwtSecret: 's3cret' });
  });
});

describe('errorHandler fallback', () => {
  it('hides internals behind a generic 500 for unexpected errors', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const app = express();
    app.get('/boom', () => {
      throw new Error('database password is hunter2');
    });
    app.use(errorHandler);

    const res = await request(app).get('/boom');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: { message: 'Internal server error' } });
  });
});
