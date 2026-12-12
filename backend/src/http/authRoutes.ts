import { Router } from 'express';
import type { AuthService } from '../services/authService.js';
import { loginSchema, registerSchema } from '../validation/schemas.js';
import { parseOrThrow } from './validate.js';

export function authRoutes(auth: AuthService): Router {
  const router = Router();

  router.post('/register', async (req, res) => {
    const input = parseOrThrow(registerSchema, req.body);
    res.status(201).json(await auth.register(input));
  });

  router.post('/login', async (req, res) => {
    const input = parseOrThrow(loginSchema, req.body);
    res.json(await auth.login(input));
  });

  return router;
}
