import { Router } from 'express';
import type { EventService } from '../services/eventService.js';
import type { TokenService } from '../services/tokenService.js';
import { addSeatsSchema, eventSearchSchema, idSchema, newEventSchema, updateEventSchema } from '../validation/schemas.js';
import { authenticate, requireAdmin } from './authMiddleware.js';
import { parseOrThrow } from './validate.js';

export function eventRoutes(events: EventService, tokens: TokenService): Router {
  const router = Router();
  router.use(authenticate(tokens));

  router.post('/', requireAdmin, (req, res) => {
    const input = parseOrThrow(newEventSchema, req.body);
    res.status(201).json(events.create(input));
  });

  router.get('/', (_req, res) => {
    res.json(events.listUpcoming());
  });

  // Registered before any "/:id" route so "search" is not read as an id.
  router.get('/search', (req, res) => {
    res.json(events.search(parseOrThrow(eventSearchSchema, req.query)));
  });

  router.put('/:id', requireAdmin, (req, res) => {
    const id = parseOrThrow(idSchema, req.params.id);
    const patch = parseOrThrow(updateEventSchema, req.body);
    res.json(events.update(id, patch));
  });

  router.post('/:id/add-seats', requireAdmin, (req, res) => {
    const id = parseOrThrow(idSchema, req.params.id);
    const { seats } = parseOrThrow(addSeatsSchema, req.body);
    res.json(events.addSeats(id, seats));
  });

  router.delete('/:id', requireAdmin, (req, res) => {
    events.delete(parseOrThrow(idSchema, req.params.id));
    res.status(204).end();
  });

  return router;
}
