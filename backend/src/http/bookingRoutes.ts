import { Router } from 'express';
import type { BookingService } from '../services/bookingService.js';
import type { TokenService } from '../services/tokenService.js';
import { bookTicketsSchema, idSchema } from '../validation/schemas.js';
import { authenticate } from './authMiddleware.js';
import { parseOrThrow } from './validate.js';

/** Mounted at /api; owns every route that creates or manages bookings. */
export function bookingRoutes(bookings: BookingService, tokens: TokenService): Router {
  const router = Router();
  const requireLogin = authenticate(tokens);

  router.post('/events/:id/book', requireLogin, (req, res) => {
    const eventId = parseOrThrow(idSchema, req.params.id);
    const { tickets } = parseOrThrow(bookTicketsSchema, req.body);
    res.status(201).json(bookings.book(req.auth!.userId, eventId, tickets));
  });

  router.get('/bookings/me', requireLogin, (req, res) => {
    res.json(bookings.listForUser(req.auth!.userId));
  });

  router.post('/bookings/:id/cancel', requireLogin, (req, res) => {
    const bookingId = parseOrThrow(idSchema, req.params.id);
    res.json(bookings.cancel(req.auth!.userId, bookingId));
  });

  return router;
}
