import type { Clock } from '../clock.js';
import type { Event, EventSearchFilter } from '../domain/types.js';
import { ConflictError } from '../errors.js';
import type { EventRepository } from '../repositories/eventRepository.js';
import type { NewEventInput } from '../validation/schemas.js';

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly clock: Clock,
  ) {}

  create(input: NewEventInput): Event {
    if (this.events.findByCode(input.code)) {
      throw new ConflictError(`Event code ${input.code} already exists`);
    }
    return this.events.create(input);
  }

  /** Listing is just a search with no criteria: upcoming events, soonest first. */
  listUpcoming(): Event[] {
    return this.search({});
  }

  search(filter: EventSearchFilter): Event[] {
    return this.events.search(filter, this.clock.now().toISOString());
  }
}
