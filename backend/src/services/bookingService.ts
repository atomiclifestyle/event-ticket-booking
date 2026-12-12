import type { Clock } from '../clock.js';
import type { Transaction } from '../db/transaction.js';
import { roundMoney } from '../domain/money.js';
import type { Booking } from '../domain/types.js';
import { ConflictError, NotFoundError } from '../errors.js';
import type { BookingRepository } from '../repositories/bookingRepository.js';
import type { EventRepository } from '../repositories/eventRepository.js';

export class BookingService {
  constructor(
    private readonly events: EventRepository,
    private readonly bookings: BookingRepository,
    private readonly clock: Clock,
    private readonly inTransaction: Transaction,
  ) {}

  /** Books `tickets` seats for the user. Seat check, decrement and insert succeed or fail together. */
  book(userId: number, eventId: number, tickets: number): Booking {
    return this.inTransaction(() => {
      const event = this.events.findById(eventId);
      if (!event) {
        throw new NotFoundError('Event not found');
      }
      const now = this.clock.now();
      if (new Date(event.startsAt) <= now) {
        throw new ConflictError('This event has already started and can no longer be booked');
      }
      if (event.seatsAvailable === 0) {
        throw new ConflictError('This event is sold out');
      }
      if (!this.events.reserveSeats(event.id, tickets)) {
        const seats = event.seatsAvailable;
        throw new ConflictError(`Only ${seats} ${seats === 1 ? 'seat' : 'seats'} available`);
      }
      return this.bookings.create({
        userId,
        eventId: event.id,
        tickets,
        pricePerTicket: event.price,
        totalPrice: roundMoney(event.price * tickets),
        bookedAt: now.toISOString(),
      });
    });
  }
}
