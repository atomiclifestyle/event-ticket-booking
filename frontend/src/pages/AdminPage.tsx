import { useCallback, useEffect, useState, type FormEvent } from 'react';
import { api, ApiError } from '../api/client';
import type { EventInput, EventItem } from '../api/types';
import { EventForm } from '../components/EventForm';
import { Button, EmptyState, ErrorNote, Field, Modal, Spinner } from '../components/ui';
import { useToast } from '../context/ToastContext';
import { formatDateTime, formatPrice, styleFor } from '../lib/format';

type Dialog = { kind: 'create' } | { kind: 'edit'; event: EventItem } | { kind: 'seats'; event: EventItem } | { kind: 'delete'; event: EventItem } | null;

/** Admin console: create, edit, delete events and top up seats. */
export function AdminPage() {
  const toast = useToast();
  const [events, setEvents] = useState<EventItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<Dialog>(null);

  const load = useCallback(async () => {
    try {
      setEvents(await api.listEvents());
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not load events');
    }
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  const close = () => setDialog(null);

  async function save(input: EventInput) {
    if (dialog?.kind === 'edit') {
      await api.updateEvent(dialog.event.id, input);
      toast.success('Event updated');
    } else {
      await api.createEvent(input);
      toast.success('Event created');
    }
    close();
    void load();
  }

  async function remove(event: EventItem) {
    try {
      await api.deleteEvent(event.id);
      toast.success(`Deleted ${event.name}`);
    } catch (err) {
      toast.error(err instanceof ApiError ? err.message : 'Could not delete the event');
    }
    close();
    void load();
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4 pt-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-white sm:text-4xl">Manage events</h1>
          <p className="mt-1 text-ink-300">Create events, adjust details and add seats.</p>
        </div>
        <Button onClick={() => setDialog({ kind: 'create' })}>＋ Add event</Button>
      </header>
      <ErrorNote message={error} />

      {events === null && !error ? (
        <Spinner label="Loading events" />
      ) : events && events.length === 0 ? (
        <EmptyState title="No upcoming events" body="Add your first event to get started." action={<Button onClick={() => setDialog({ kind: 'create' })}>Add event</Button>} />
      ) : (
        <ul className="grid gap-4">
          {events?.map((event) => (
            <li key={event.id} className="rise flex flex-col gap-4 rounded-3xl bg-ink-800/80 p-5 ring-1 ring-white/5 lg:flex-row lg:items-center">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-ink-500">{event.code}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ${styleFor(event.category).chip}`}>{styleFor(event.category).label}</span>
                </div>
                <h2 className="font-display text-lg font-semibold text-white">{event.name}</h2>
                <p className="text-sm text-ink-300">{event.venue} · {formatDateTime(event.startsAt)}</p>
              </div>
              <dl className="flex gap-6 text-sm">
                <div><dt className="text-xs text-ink-500">Price</dt><dd className="font-semibold text-ticket">{formatPrice(event.price)}</dd></div>
                <div><dt className="text-xs text-ink-500">Seats left</dt><dd className={`font-semibold ${event.seatsAvailable === 0 ? 'text-pulse' : 'text-white'}`}>{event.seatsAvailable}</dd></div>
              </dl>
              <div className="flex flex-wrap gap-2">
                <Button variant="secondary" onClick={() => setDialog({ kind: 'seats', event })}>＋ Seats</Button>
                <Button variant="secondary" onClick={() => setDialog({ kind: 'edit', event })}>Edit</Button>
                <Button variant="danger" onClick={() => setDialog({ kind: 'delete', event })}>Delete</Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {(dialog?.kind === 'create' || dialog?.kind === 'edit') && (
        <EventForm event={dialog.kind === 'edit' ? dialog.event : undefined} onSubmit={save} onClose={close} />
      )}
      {dialog?.kind === 'seats' && <AddSeatsDialog event={dialog.event} onClose={close} onDone={() => { close(); void load(); }} />}
      {dialog?.kind === 'delete' && (
        <Modal title="Delete this event?" onClose={close}>
          <p className="text-sm text-ink-300"><strong className="text-white">{dialog.event.name}</strong> will be removed permanently. Events with confirmed bookings cannot be deleted.</p>
          <div className="mt-6 flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={close}>Keep it</Button>
            <Button variant="danger" className="flex-1" onClick={() => remove(dialog.event)}>Delete</Button>
          </div>
        </Modal>
      )}
    </div>
  );
}

function AddSeatsDialog({ event, onClose, onDone }: { event: EventItem; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [seats, setSeats] = useState('25');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const updated = await api.addSeats(event.id, Number(seats));
      toast.success(`${event.name} now has ${updated.seatsAvailable} seats available`);
      onDone();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not add seats');
      setBusy(false);
    }
  }

  return (
    <Modal title={`Add seats to ${event.code}`} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <p className="text-sm text-ink-300">{event.name} currently has <strong className="text-white">{event.seatsAvailable}</strong> seats available.</p>
        <Field label="Seats to add" type="number" min={1} step={1} required value={seats} onChange={(e) => setSeats(e.target.value)} />
        <ErrorNote message={error} />
        <div className="flex gap-3">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button type="submit" className="flex-1" disabled={busy}>{busy ? 'Adding…' : 'Add seats'}</Button>
        </div>
      </form>
    </Modal>
  );
}
