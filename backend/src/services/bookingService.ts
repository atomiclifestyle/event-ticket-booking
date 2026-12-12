import type { Clock } from '../clock.js';
import type { Transaction } from '../db/transaction.js';
import { hasStarted } from '../domain/eventRules.js';
import { roundMoney } from '../domain/money.js';
import type { Booking, BookingRecord } from '../domain/types.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../errors.js';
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
      if (hasStarted(event.startsAt, now)) {
        throw new ConflictError('This event has already started and can no longer be booked');
      }
      if (event.seatsAvailable === 0) {
        throw new ConflictError('This event is sold out');
      }
      if (!this.events.reserveSeats(event.id, tickets)) {
        const seats = event.seatsAvailable;
        throw new ConflictError(`Only ${seats} ${seats === 1 ? 'seat' : 'seats'} available`);
      }
      const record = this.bookings.create({
        userId,
        eventId: event.id,
        tickets,
        pricePerTicket: event.price,
        totalPrice: roundMoney(event.price * tickets),
        bookedAt: now.toISOString(),
      });
      return this.present(record, now);
    });
  }

  listForUser(userId: number): Booking[] {
    const now = this.clock.now();
    return this.bookings.findByUser(userId).map((record) => this.present(record, now));
  }

  /** Only the owner may cancel, only once, and only before the event starts. */
  cancel(userId: number, bookingId: number): Booking {
    return this.inTransaction(() => {
      const booking = this.bookings.findById(bookingId);
      if (!booking) {
        throw new NotFoundError('Booking not found');
      }
      if (booking.userId !== userId) {
        throw new ForbiddenError('You can only cancel your own bookings');
      }
      if (booking.status === 'cancelled') {
        throw new ConflictError('This booking is already cancelled');
      }
      const now = this.clock.now();
      if (hasStarted(booking.event.startsAt, now)) {
        throw new ConflictError('This event has already started, so the booking can no longer be cancelled');
      }
      this.bookings.markCancelled(booking.id, now.toISOString());
      this.events.addSeats(booking.eventId, booking.tickets);
      return this.present(this.bookings.findById(booking.id) as BookingRecord, now);
    });
  }

  private present(record: BookingRecord, now: Date): Booking {
    return {
      ...record,
      cancellable: record.status === 'confirmed' && !hasStarted(record.event.startsAt, now),
    };
  }
}
