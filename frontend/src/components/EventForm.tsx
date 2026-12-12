import { useState, type FormEvent } from 'react';
import { ApiError } from '../api/client';
import type { EventInput, EventItem } from '../api/types';
import { CATEGORIES, styleFor, toLocalInputValue } from '../lib/format';
import { Button, ErrorNote, Field, Modal, SelectField } from './ui';

/** Create (no `event`) or edit (with `event`). Seats are set on creation and topped up via "Add seats". */
export function EventForm({ event, onSubmit, onClose }: { event?: EventItem; onSubmit: (input: EventInput) => Promise<void>; onClose: () => void }) {
  const [form, setForm] = useState({
    code: event?.code ?? '',
    name: event?.name ?? '',
    venue: event?.venue ?? '',
    category: event?.category ?? 'concert',
    startsAt: event ? toLocalInputValue(event.startsAt) : '',
    price: event ? String(event.price) : '',
    seatsAvailable: '100',
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [key]: e.target.value });

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await onSubmit({
        code: form.code,
        name: form.name,
        venue: form.venue,
        category: form.category,
        startsAt: new Date(form.startsAt).toISOString(), // local input -> absolute UTC instant
        price: Number(form.price),
        ...(event ? {} : { seatsAvailable: Number(form.seatsAvailable) }),
      });
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Could not save the event');
      setBusy(false);
    }
  }

  return (
    <Modal title={event ? `Edit ${event.code}` : 'Add a new event'} onClose={onClose}>
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Event code" required placeholder="CON-101" value={form.code} onChange={set('code')} hint="Must be unique" />
          <SelectField label="Category" value={form.category} onChange={set('category')}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{styleFor(c).label}</option>)}
          </SelectField>
        </div>
        <Field label="Name" required value={form.name} onChange={set('name')} />
        <Field label="Venue" required value={form.venue} onChange={set('venue')} />
        <Field label="Date & time" type="datetime-local" required value={form.startsAt} onChange={set('startsAt')} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Ticket price (₹)" type="number" min={0} step="0.01" required value={form.price} onChange={set('price')} />
          {!event && <Field label="Seats available" type="number" min={0} step={1} required value={form.seatsAvailable} onChange={set('seatsAvailable')} />}
        </div>
        <ErrorNote message={error} />
        <div className="flex gap-3 pt-1">
          <Button type="button" variant="secondary" className="flex-1" onClick={onClose}>Cancel</Button>
          <Button type="submit" className="flex-1" disabled={busy}>{busy ? 'Saving…' : event ? 'Save changes' : 'Create event'}</Button>
        </div>
      </form>
    </Modal>
  );
}
