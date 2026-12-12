import { Router } from 'express';
import type { AuthService } from '../services/authService.js';
import { registerSchema } from '../validation/schemas.js';
import { parseOrThrow } from './validate.js';

export function authRoutes(auth: AuthService): Router {
  const router = Router();

  router.post('/register', async (req, res) => {
    const input = parseOrThrow(registerSchema, req.body);
    res.status(201).json(await auth.register(input));
  });

  return router;
}
