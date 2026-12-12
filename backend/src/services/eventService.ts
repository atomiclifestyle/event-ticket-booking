import type { Event } from '../domain/types.js';
import { ConflictError } from '../errors.js';
import type { EventRepository } from '../repositories/eventRepository.js';
import type { NewEventInput } from '../validation/schemas.js';

export class EventService {
  constructor(private readonly events: EventRepository) {}

  create(input: NewEventInput): Event {
    if (this.events.findByCode(input.code)) {
      throw new ConflictError(`Event code ${input.code} already exists`);
    }
    return this.events.create(input);
  }
}
