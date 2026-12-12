import { useState } from 'react';
import { api, ApiError } from '../api/client';
import type { EventItem } from '../api/types';
import { useToast } from '../context/ToastContext';
import { formatDateTime, formatPrice } from '../lib/format';
import { Button, ErrorNote, Modal } from './ui';

const MAX_PER_ORDER = 10;

/** Lets the user pick a ticket quantity, shows the running total, then books. */
export function BookDialog({ event, onClose, onBooked }: { event: EventItem; onClose: () => void; onBooked: () => void }) {
  const toast = useToast();
  const limit = Math.min(event.seatsAvailable, MAX_PER_ORDER);
  const [tickets, setTickets] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      await api.bookTickets(event.id, tickets);
      toast.success(`Booked ${tickets} ticket${tickets > 1 ? 's' : ''} for ${event.name}`);
      onBooked();
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Booking failed');
      if (err instanceof ApiError && err.status === 409) onBooked(); // seats/time changed: refresh the list behind
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title="Book tickets" onClose={onClose}>
      <div className="space-y-5">
        <div>
          <p className="font-display text-lg font-semibold text-white">{event.name}</p>
          <p className="text-sm text-ink-300">{event.venue} · {formatDateTime(event.startsAt)}</p>
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-ink-900 p-4 ring-1 ring-white/10">
          <div>
            <p className="text-sm font-medium text-white">Tickets</p>
            <p className="text-xs text-ink-500">{event.seatsAvailable} seats available</p>
          </div>
          <div className="flex items-center gap-3">
            <button aria-label="Fewer tickets" disabled={tickets <= 1} onClick={() => setTickets((n) => n - 1)} className="grid size-10 place-items-center rounded-xl bg-ink-700 text-lg hover:bg-ink-500/60 disabled:opacity-40">−</button>
            <output aria-label="Ticket quantity" className="w-8 text-center font-display text-2xl font-bold text-white">{tickets}</output>
            <button aria-label="More tickets" disabled={tickets >= limit} onClick={() => setTickets((n) => n + 1)} className="grid size-10 place-items-center rounded-xl bg-ink-700 text-lg hover:bg-ink-500/60 disabled:opacity-40">+</button>
          </div>
        </div>

        <div className="flex items-baseline justify-between border-t border-dashed border-white/15 pt-4">
          <span className="text-sm text-ink-300">{tickets} × {formatPrice(event.price)}</span>
          <span className="font-display text-3xl font-bold text-ticket">{formatPrice(Math.round(event.price * tickets * 100) / 100)}</span>
        </div>

        <ErrorNote message={error} />
        <div className="flex gap-3">
          <Button variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button className="flex-1" onClick={confirm} disabled={busy}>{busy ? 'Booking…' : 'Confirm booking'}</Button>
        </div>
      </div>
    </Modal>
  );
}
