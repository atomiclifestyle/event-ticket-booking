import type { Clock } from '../clock.js';
import type { Event, EventSearchFilter } from '../domain/types.js';
import { ConflictError, NotFoundError } from '../errors.js';
import type { BookingRepository } from '../repositories/bookingRepository.js';
import type { EventRepository } from '../repositories/eventRepository.js';
import type { NewEventInput, UpdateEventInput } from '../validation/schemas.js';

export class EventService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly clock: Clock,
  ) {}

  create(input: NewEventInput): Event {
    if (this.events.findByCode(input.code)) {
      throw new ConflictError(`Event code ${input.code} already exists`);
    }
    return this.events.create(input);
  }

  update(id: number, patch: UpdateEventInput): Event {
    if (!this.events.findById(id)) {
      throw new NotFoundError('Event not found');
    }
    if (patch.code !== undefined) {
      const owner = this.events.findByCode(patch.code);
      if (owner && owner.id !== id) {
        throw new ConflictError(`Event code ${patch.code} already exists`);
      }
    }
    return this.events.update(id, patch) as Event;
  }

  addSeats(id: number, seats: number): Event {
    if (!this.events.addSeats(id, seats)) {
      throw new NotFoundError('Event not found');
    }
    return this.events.findById(id) as Event;
  }

  /** Events with confirmed bookings cannot be deleted; customers must be refunded/cancelled first. */
  delete(id: number): void {
    if (this.bookings.countConfirmedForEvent(id) > 0) {
      throw new ConflictError('Cannot delete an event that has confirmed bookings');
    }
    if (!this.events.delete(id)) {
      throw new NotFoundError('Event not found');
    }
  }

  /** Listing is just a search with no criteria: upcoming events, soonest first. */
  listUpcoming(): Event[] {
    return this.search({});
  }

  search(filter: EventSearchFilter): Event[] {
    return this.events.search(filter, this.clock.now().toISOString());
  }
}
