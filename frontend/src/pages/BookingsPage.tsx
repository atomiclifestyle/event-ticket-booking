import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api, ApiError } from '../api/client';
import type { Booking } from '../api/types';
import { Button, EmptyState, ErrorNote, Modal, Spinner } from '../components/ui';
import { useToast } from '../context/ToastContext';
import { formatDateTime, formatPrice, styleFor } from '../lib/format';

export function BookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<Booking | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setBookings(await api.myBookings());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load your bookings');
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function cancel(booking: Booking) {
    setBusy(true);
    try {
      await api.cancelBooking(booking.id);
      toast.success(`Cancelled your booking for ${booking.event.name}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not cancel the booking');
    } finally {
      setBusy(false);
      setConfirming(null);
      void load();
    }
  }

  return (
    <div className="space-y-6">
      <header className="pt-4">
        <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">My bookings</h1>
        <p className="mt-1 text-ink-300">Every ticket you've booked, past and present.</p>
      </header>
      <ErrorNote message={error} />

      {bookings === null && !error ? (
        <Spinner label="Loading your bookings" />
      ) : bookings && bookings.length === 0 ? (
        <EmptyState title="No bookings yet" body="When you book an event it will show up here." action={<Link to="/" className="rounded-xl bg-ticket px-4 py-2.5 text-sm font-semibold text-ink-950">Browse events</Link>} />
      ) : (
        <ul className="space-y-4">
          {bookings?.map((booking) => (
            <BookingRow key={booking.id} booking={booking} onCancel={() => setConfirming(booking)} />
          ))}
        </ul>
      )}

      {confirming && (
        <Modal title="Cancel this booking?" onClose={() => setConfirming(null)}>
          <p className="text-sm text-ink-300">
            {confirming.tickets} ticket{confirming.tickets > 1 ? 's' : ''} for <strong className="text-white">{confirming.event.name}</strong> will be released back to the event.
          </p>
          <div className="mt-6 flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setConfirming(null)}>Keep booking</Button>
            <Button variant="danger" className="flex-1" disabled={busy} onClick={() => cancel(confirming)}>{busy ? 'Cancelling…' : 'Yes, cancel'}</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function BookingRow({ booking, onCancel }: { booking: Booking; onCancel: () => void }) {
  const style = styleFor(booking.event.category);
  const cancelled = booking.status === 'cancelled';
  const started = !cancelled && !booking.cancellable;

  return (
    <li className={`rise flex flex-col gap-4 rounded-3xl bg-ink-800/80 p-5 ring-1 ring-white/5 sm:flex-row sm:items-center ${cancelled ? 'opacity-60' : ''}`}>
      <div className="grid size-14 shrink-0 place-items-center rounded-2xl bg-ink-900 text-2xl" aria-hidden>{style.glyph}</div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-lg font-semibold text-white">{booking.event.name}</h2>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${cancelled ? 'bg-pulse/15 text-pulse' : 'bg-mint/15 text-mint'}`}>
            {cancelled ? 'Cancelled' : started ? 'Attended / started' : 'Confirmed'}
          </span>
        </div>
        <p className="text-sm text-ink-300">{booking.event.venue} · {formatDateTime(booking.event.startsAt)}</p>
        <p className="mt-1 text-xs text-ink-500">Booking #{booking.id} · booked {formatDateTime(booking.bookedAt)}</p>
      </div>
      <div className="flex items-center justify-between gap-5 sm:flex-col sm:items-end sm:justify-center">
        <div className="text-right">
          <div className="font-display text-xl font-bold text-ticket">{formatPrice(booking.totalPrice)}</div>
          <div className="text-xs text-ink-300">{booking.tickets} × {formatPrice(booking.pricePerTicket)}</div>
        </div>
        {booking.cancellable && <Button variant="danger" onClick={onCancel}>Cancel</Button>}
      </div>
    </li>
  );
}
